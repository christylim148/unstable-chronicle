"""Tells the browser game which keyboard a key press came from.

Reads keys with Windows Raw Input (it only listens, it never blocks or changes keys)
and passes them to the game over a WebSocket on this PC only.
Never prints, logs or saves which keys are pressed.
"""
import argparse
import base64
import ctypes
import errno
import hashlib
import json
import queue
import re
import socket
import struct
import sys
import threading
import time
import traceback

HOST, PORT = "127.0.0.1", 38917
GAME_ORIGIN = "https://uustorymode2d.netlify.app"
MAX_FRAME = 4096
MAX_QUEUE = 500

NAMES = {"413c-2106": "Dell QuietKey", "320f-5055": "GMK87"}
IGNORED = {"25a7-fa7f"}  # wireless mouse dongle that pretends to be a keyboard


# ---------- Keys: position on the keyboard to KeyboardEvent.code ----------

def _build_codes():
    codes = {}

    def row(first, names):
        for i, name in enumerate(names.split()):
            codes[first + i, False] = name

    row(0x01, "Escape Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 "
              "Minus Equal Backspace Tab")
    row(0x10, "KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight "
              "Enter ControlLeft")
    row(0x1E, "KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Backquote "
              "ShiftLeft Backslash")
    row(0x2C, "KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight "
              "NumpadMultiply AltLeft Space CapsLock")
    row(0x3B, "F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 NumLock")
    row(0x47, "Numpad7 Numpad8 Numpad9 NumpadSubtract Numpad4 Numpad5 Numpad6 NumpadAdd "
              "Numpad1 Numpad2 Numpad3 Numpad0 NumpadDecimal")
    row(0x56, "IntlBackslash F11 F12")
    for make, name in {
        0x1C: "NumpadEnter", 0x1D: "ControlRight", 0x35: "NumpadDivide", 0x38: "AltRight",
        0x47: "Home", 0x48: "ArrowUp", 0x49: "PageUp", 0x4B: "ArrowLeft", 0x4D: "ArrowRight",
        0x4F: "End", 0x50: "ArrowDown", 0x51: "PageDown", 0x52: "Insert", 0x53: "Delete",
        0x5B: "MetaLeft", 0x5C: "MetaRight", 0x5D: "ContextMenu",
    }.items():
        codes[make, True] = name
    return codes


CODES = _build_codes()  # (scan code, has E0 prefix) -> name


# ---------- Raw keyboard records ----------
# Fixed-size types, so the layout is the 64-bit Windows one on every system.

class RAWINPUTHEADER(ctypes.Structure):
    _fields_ = [("dwType", ctypes.c_uint32), ("dwSize", ctypes.c_uint32),
                ("hDevice", ctypes.c_uint64), ("wParam", ctypes.c_uint64)]


class RAWKEYBOARD(ctypes.Structure):
    _fields_ = [("MakeCode", ctypes.c_uint16), ("Flags", ctypes.c_uint16),
                ("Reserved", ctypes.c_uint16), ("VKey", ctypes.c_uint16),
                ("Message", ctypes.c_uint32), ("ExtraInformation", ctypes.c_uint32)]


class RAWINPUT(ctypes.Structure):  # keyboard form only
    _fields_ = [("header", RAWINPUTHEADER), ("keyboard", RAWKEYBOARD)]


def parse_raw(data):
    """Bytes of one RAWINPUT record -> (device handle, code, down), or None to ignore it."""
    if len(data) < ctypes.sizeof(RAWINPUT):
        return None
    raw = RAWINPUT.from_buffer_copy(data)
    kb = raw.keyboard
    if raw.header.dwType != 1 or raw.header.hDevice == 0:  # not a keyboard, or injected
        return None
    if kb.MakeCode == 0xFF or kb.VKey == 0xFF or kb.Flags & 4:  # overrun, fake key, Pause
        return None
    e0 = bool(kb.Flags & 2)
    if e0 and kb.MakeCode in (0x2A, 0x36):  # fake shifts
        return None
    code = CODES.get((kb.MakeCode, e0))
    return code and (raw.header.hDevice, code, not kb.Flags & 1)


def keyboard_from_path(path):
    """Device path -> (id, name), or None for devices that do not count."""
    m = re.search(r"VID_([0-9A-F]{4})&PID_([0-9A-F]{4})", path or "", re.I)
    if not m:
        return None
    pair = "-".join(m.groups()).lower()
    if pair in IGNORED:
        return None
    return "kb-" + pair, NAMES.get(pair) or "Keyboard " + ":".join(m.groups()).upper()


# ---------- State shared by the key reader and the game connection ----------

class Core:
    def __init__(self, say, check=False):
        self.say = say
        self.check = check
        self.lock = threading.Lock()
        self.handles = {}  # device handle -> (id, name) or None if ignored
        self.held = {}     # id -> set of codes
        self.client = None
        self.shown = {}    # id -> last time --check showed it

    def _devices(self):
        found = sorted({kb for kb in self.handles.values() if kb})
        return [{"id": i, "name": n} for i, n in found]

    def _list_changed(self, before):
        devices = self._devices()
        if devices != before:
            names = ", ".join(d["name"] for d in devices)
            self.say("Keyboards: " + names if names else "No keyboards found.")
            if self.client:
                self.client.send({"t": "devices", "devices": devices})

    def _send_key(self, kb_id, code, down, repeat):
        if self.client and self.client.listening:
            self.client.send({"t": "key", "id": kb_id, "code": code,
                              "down": down, "repeat": repeat}, is_key=True)

    def arrived(self, found):
        """found: list of (handle, device path)"""
        with self.lock:
            before = self._devices()
            for handle, path in found:
                self.handles[handle] = keyboard_from_path(path)
            self._list_changed(before)

    def removed(self, handle):
        with self.lock:
            before = self._devices()
            kb = self.handles.pop(handle, None)
            if kb:
                for code in sorted(self.held.pop(kb[0], ())):
                    self._send_key(kb[0], code, False, False)
            self._list_changed(before)

    def raw(self, data, find_path=None):
        """One raw record. The window procedure and the fake keyboards both come here."""
        key = parse_raw(data)
        if not key:
            return
        handle, code, down = key
        if handle not in self.handles and find_path:
            self.arrived([(handle, find_path(handle))])
        with self.lock:
            kb = self.handles.get(handle)
            if not kb:
                return
            held = self.held.setdefault(kb[0], set())
            repeat = down and code in held
            (held.add if down else held.discard)(code)
            self._send_key(kb[0], code, down, repeat)
            if self.check and down and not repeat:
                now = time.monotonic()
                if now - self.shown.get(kb[0], -9) >= 1:
                    self.shown[kb[0]] = now
                    self.say(kb[1])

    def connect(self, client):
        with self.lock:
            old, self.client = self.client, client
            self.held.clear()
            client.send({"t": "hello", "v": 1, "devices": self._devices()})
        if old:
            old.finish(1000, b"replaced")
        self.say("The game took over from an older connection." if old
                 else "The game is connected.")

    def disconnect(self, client):
        with self.lock:
            client.listening = False
            if self.client is not client:
                return
            self.client = None
            self.held.clear()
        self.say("The game has left. Waiting for it to come back.")

    def listen(self, client, on):
        with self.lock:
            if self.client is client:
                client.listening = on
                if not on:
                    self.held.clear()


# ---------- WebSocket ----------

def frame(opcode, payload):
    n = len(payload)
    head = bytes([0x80 | opcode, n]) if n < 126 else struct.pack("!BBH", 0x80 | opcode, 126, n)
    return head + payload


class Client:
    """The connected game. send() never waits: a thread does the sending."""

    def __init__(self, sock):
        self.sock = sock
        self.listening = False
        self.queue = queue.Queue()
        threading.Thread(target=self._sender, daemon=True).start()

    def send(self, message, is_key=False):
        self.put(frame(1, json.dumps(message, separators=(",", ":")).encode()), is_key)

    def put(self, data, is_key=False):
        if self.queue.qsize() >= MAX_QUEUE:
            self.listening = False
            self.kill()
        else:
            self.queue.put((data, is_key))

    def finish(self, code, reason=b""):
        """Send a close frame, then hang up, after a second at the latest."""
        self.listening = False
        self.queue.put((frame(8, struct.pack("!H", code) + reason), False))
        self.queue.put(None)
        timer = threading.Timer(1, self.kill)
        timer.daemon = True
        timer.start()

    def kill(self):
        try:
            self.sock.shutdown(socket.SHUT_RDWR)
        except OSError:
            pass
        self.sock.close()

    def _sender(self):
        try:
            while True:
                item = self.queue.get()
                if item is None:
                    break
                data, is_key = item
                if self.listening or not is_key:
                    self.sock.sendall(data)
        except OSError:
            pass
        self.kill()


class Reader:
    def __init__(self, sock):
        self.sock = sock
        self.buf = b""

    def _more(self):
        data = self.sock.recv(4096)
        if not data:
            raise ConnectionError
        self.buf += data

    def exactly(self, n):
        while len(self.buf) < n:
            self._more()
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def http_head(self):
        while b"\r\n\r\n" not in self.buf:
            if len(self.buf) > 16384:
                raise ConnectionError
            self._more()
        head, self.buf = self.buf.split(b"\r\n\r\n", 1)
        return head.decode("latin-1")


def answer_handshake(head, origins):
    """HTTP request head -> (accepted, answer bytes)"""
    lines = head.split("\r\n")
    headers = {}
    for line in lines[1:]:
        name, _, value = line.partition(":")
        name, value = name.strip().lower(), value.strip()
        headers[name] = headers[name] + "," + value if name in headers else value

    def refuse(status):
        return False, ("HTTP/1.1 %s\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"
                       % status).encode()

    if not lines[0].startswith("GET ") or headers.get("upgrade", "").lower() != "websocket":
        return refuse("404 Not Found")
    if (headers.get("origin") not in origins
            or headers.get("host") not in ("127.0.0.1:%d" % PORT, "localhost:%d" % PORT)):
        return refuse("403 Forbidden")
    key = headers.get("sec-websocket-key")
    if not key or headers.get("sec-websocket-version") != "13":
        return refuse("400 Bad Request")
    digest = hashlib.sha1((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode()).digest()
    return True, ("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\n"
                  "Connection: Upgrade\r\nSec-WebSocket-Accept: %s\r\n\r\n"
                  % base64.b64encode(digest).decode()).encode()


def read_messages(reader, core, client):
    """Handle frames from the game. Returns the close code to answer with."""
    while True:
        first, second = reader.exactly(2)
        opcode, size = first & 15, second & 127
        if not first & 0x80 or first & 0x70 or not second & 0x80:
            return 1002  # fragmented, extension bits, or not masked
        if opcode >= 8 and size > 125:
            return 1002
        if size == 127:  # 64-bit length, always over the limit
            return 1009
        if size == 126:
            size = struct.unpack("!H", reader.exactly(2))[0]
        if size > MAX_FRAME:
            return 1009
        mask = reader.exactly(4)
        data = bytes(b ^ mask[i & 3] for i, b in enumerate(reader.exactly(size)))
        if opcode == 8:
            return 1000
        if opcode == 9:
            client.put(frame(10, data))
        elif opcode == 1:
            try:
                msg = json.loads(data.decode())
            except (ValueError, RecursionError):
                continue
            if (isinstance(msg, dict) and msg.get("t") == "listen"
                    and isinstance(msg.get("on"), bool)):
                core.listen(client, msg["on"])


def serve_one(sock, core, origins):
    client = None
    try:
        sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        sock.settimeout(5)
        reader = Reader(sock)
        accepted, answer = answer_handshake(reader.http_head(), origins)
        sock.sendall(answer)
        if not accepted:
            return
        sock.settimeout(None)
        client = Client(sock)
        core.connect(client)
        client.finish(read_messages(reader, core, client))
    except OSError:
        pass
    finally:
        if client:
            core.disconnect(client)
            client.queue.put(None)
        else:
            sock.close()


def open_port():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    if sys.platform != "win32":  # on Windows this option would allow two helpers at once
        server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    server.bind((HOST, PORT))
    server.listen(8)
    return server


def accept_loop(server, core, origins):
    while True:
        try:
            sock, _ = server.accept()
        except OSError:
            time.sleep(0.1)
            continue
        threading.Thread(target=serve_one, args=(sock, core, origins), daemon=True).start()


# ---------- Fake keyboards for tests ----------

FAKE_PATHS = {
    1: r"\\?\HID#VID_413C&PID_2106#7&1&0&0000#{884b96c3-56ef-11d1-bc8c-00a0c91405dd}",
    2: r"\\?\HID#VID_320F&PID_5055&MI_00#8&2&0&0000#{884b96c3-56ef-11d1-bc8c-00a0c91405dd}",
    3: r"\\?\HID#VID_320F&PID_5055&MI_01&Col05#8&3&0&0004#{884b96c3-56ef-11d1-bc8c-00a0c91405dd}",
    4: r"\\?\HID#VID_25A7&PID_FA7F&MI_00#8&4&0&0000#{884b96c3-56ef-11d1-bc8c-00a0c91405dd}",
}


def make_raw(handle, make, flags, vkey=0, kind=1):
    return struct.pack("<IIQQHHHHII", kind, 40, handle, 0, make, flags, 0, vkey, 0, 0)


def fake_reader(core, ready):
    positions = {name: key for key, name in CODES.items()}
    core.arrived(list(FAKE_PATHS.items()))
    ready()
    for line in sys.stdin:
        words = line.split()
        if len(words) == 2 and words[0] in ("plug", "unplug"):
            for handle, path in FAKE_PATHS.items():
                if (keyboard_from_path(path) or [""])[0] == words[1]:
                    if words[0] == "plug":
                        core.arrived([(handle, path)])
                    else:
                        core.removed(handle)
        elif len(words) == 3 and words[1] in positions and words[2] in ("down", "up"):
            make, e0 = positions[words[1]]
            for handle, path in FAKE_PATHS.items():
                if (keyboard_from_path(path) or [""])[0] == words[0]:
                    core.raw(make_raw(handle, make, 2 * e0 + (words[2] == "up")))
                    break


# ---------- Windows ----------

def windows_reader(core, ready):
    from ctypes import POINTER, byref, c_int, c_ssize_t, c_size_t, c_uint, c_uint16, c_uint32
    from ctypes import c_void_p, c_wchar_p, sizeof

    if sizeof(c_void_p) != 8:
        raise RuntimeError("This needs the 64-bit version of Python.")

    WM_INPUT, WM_INPUT_DEVICE_CHANGE = 0x00FF, 0x00FE
    RID_INPUT, RIDI_DEVICENAME = 0x10000003, 0x20000007
    RIDEV_INPUTSINK, RIDEV_DEVNOTIFY = 0x0100, 0x2000
    HWND_MESSAGE = c_void_p(-3)
    FAILED = 0xFFFFFFFF
    WNDPROC = ctypes.WINFUNCTYPE(c_ssize_t, c_void_p, c_uint, c_size_t, c_ssize_t)

    class WNDCLASSW(ctypes.Structure):
        _fields_ = [("style", c_uint), ("lpfnWndProc", WNDPROC), ("cbClsExtra", c_int),
                    ("cbWndExtra", c_int), ("hInstance", c_void_p), ("hIcon", c_void_p),
                    ("hCursor", c_void_p), ("hbrBackground", c_void_p),
                    ("lpszMenuName", c_wchar_p), ("lpszClassName", c_wchar_p)]

    class MSG(ctypes.Structure):
        _fields_ = [("hwnd", c_void_p), ("message", c_uint), ("wParam", c_size_t),
                    ("lParam", c_ssize_t), ("time", c_uint32), ("x", c_int), ("y", c_int),
                    ("lPrivate", c_uint32)]

    class RAWINPUTDEVICE(ctypes.Structure):
        _fields_ = [("usUsagePage", c_uint16), ("usUsage", c_uint16),
                    ("dwFlags", c_uint32), ("hwndTarget", c_void_p)]

    class RAWINPUTDEVICELIST(ctypes.Structure):
        _fields_ = [("hDevice", c_void_p), ("dwType", c_uint32)]

    user32 = ctypes.WinDLL("user32", use_last_error=True)
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)

    def declare(dll, name, restype, *argtypes):
        func = getattr(dll, name)
        func.restype, func.argtypes = restype, argtypes
        return func

    GetModuleHandle = declare(kernel32, "GetModuleHandleW", c_void_p, c_wchar_p)
    RegisterClass = declare(user32, "RegisterClassW", c_uint16, POINTER(WNDCLASSW))
    CreateWindowEx = declare(user32, "CreateWindowExW", c_void_p, c_uint32, c_wchar_p, c_wchar_p,
                             c_uint32, c_int, c_int, c_int, c_int,
                             c_void_p, c_void_p, c_void_p, c_void_p)
    DefWindowProc = declare(user32, "DefWindowProcW", c_ssize_t,
                            c_void_p, c_uint, c_size_t, c_ssize_t)
    GetMessage = declare(user32, "GetMessageW", c_int, POINTER(MSG), c_void_p, c_uint, c_uint)
    DispatchMessage = declare(user32, "DispatchMessageW", c_ssize_t, POINTER(MSG))
    RegisterRawInputDevices = declare(user32, "RegisterRawInputDevices", c_int,
                                      POINTER(RAWINPUTDEVICE), c_uint, c_uint)
    GetRawInputData = declare(user32, "GetRawInputData", c_uint,
                              c_void_p, c_uint, c_void_p, POINTER(c_uint), c_uint)
    GetRawInputDeviceList = declare(user32, "GetRawInputDeviceList", c_uint,
                                    c_void_p, POINTER(c_uint), c_uint)
    GetRawInputDeviceInfo = declare(user32, "GetRawInputDeviceInfoW", c_uint,
                                    c_void_p, c_uint, c_void_p, POINTER(c_uint))

    def find_path(handle):
        size = c_uint(1024)  # in characters for a device name
        name = ctypes.create_unicode_buffer(size.value)
        got = GetRawInputDeviceInfo(handle, RIDI_DEVICENAME, name, byref(size))
        return "" if got in (0, FAILED) else name.value

    def keyboards_now():
        for _ in range(5):  # the list can grow between the two calls
            count = c_uint(0)
            GetRawInputDeviceList(None, byref(count), sizeof(RAWINPUTDEVICELIST))
            count.value += 8
            items = (RAWINPUTDEVICELIST * count.value)()
            got = GetRawInputDeviceList(items, byref(count), sizeof(RAWINPUTDEVICELIST))
            if got != FAILED:
                return [(d.hDevice, find_path(d.hDevice)) for d in items[:got]
                        if d.dwType == 1 and d.hDevice]
        return []

    buffer = (ctypes.c_uint64 * 128)()  # 8-byte aligned, a keyboard record needs 40 bytes
    problem_shown = []

    def window_proc(hwnd, message, wparam, lparam):
        try:
            if message == WM_INPUT:
                size = c_uint(sizeof(buffer))
                got = GetRawInputData(lparam, RID_INPUT, buffer, byref(size),
                                      sizeof(RAWINPUTHEADER))
                if got not in (0, FAILED):
                    core.raw(ctypes.string_at(buffer, got), find_path)
            elif message == WM_INPUT_DEVICE_CHANGE:
                handle = lparam & 0xFFFFFFFFFFFFFFFF
                if wparam == 1:
                    core.arrived([(handle, find_path(handle))])
                elif wparam == 2:
                    core.removed(handle)
        except Exception as e:
            if not problem_shown:
                problem_shown.append(True)
                core.say("A problem while reading the keyboards: " + type(e).__name__)
        return DefWindowProc(hwnd, message, wparam, lparam)

    callback = WNDPROC(window_proc)  # stays referenced while the loop below runs
    instance = GetModuleHandle(None)
    window_class = WNDCLASSW(lpfnWndProc=callback, hInstance=instance,
                             lpszClassName="KeyboardHelperWindow")
    if not RegisterClass(byref(window_class)):
        raise ctypes.WinError(ctypes.get_last_error())
    hwnd = CreateWindowEx(0, "KeyboardHelperWindow", "Keyboard helper", 0, 0, 0, 0, 0,
                          HWND_MESSAGE, None, instance, None)
    if not hwnd:
        raise ctypes.WinError(ctypes.get_last_error())
    device = RAWINPUTDEVICE(1, 6, RIDEV_INPUTSINK | RIDEV_DEVNOTIFY, hwnd)
    if not RegisterRawInputDevices(byref(device), 1, sizeof(device)):
        raise ctypes.WinError(ctypes.get_last_error())
    core.arrived(keyboards_now())
    ready()

    msg = MSG()
    while True:
        result = GetMessage(byref(msg), None, 0, 0)
        if result == -1:
            raise ctypes.WinError(ctypes.get_last_error())
        if result == 0:
            raise RuntimeError("Windows closed the helper's hidden window.")
        DispatchMessage(byref(msg))


# ---------- Start ----------

def wait_for_enter():
    try:
        input("Press Enter to close.")
    except (EOFError, KeyboardInterrupt):
        pass


def run(args):
    # Only this thread prints. Clicking into a console window can pause printing,
    # and that must not hold up the keys.
    output = queue.Queue()
    core = Core(output.put, args.check)
    server = None
    if not args.check:
        try:
            server = open_port()
        except OSError as e:
            if e.errno != errno.EADDRINUSE:
                raise
            print("The keyboard helper is probably already running (port %d is in use)." % PORT)
            print("Look for its other window.")
            wait_for_enter()
            return 1

    def ready():
        if not core._devices():
            output.put("No keyboards found yet. Plug one in.")
        if args.check:
            output.put("Press keys on each keyboard. Its name appears here, never the key.")
        else:
            output.put("Go back to the game and press Connect keyboards.")
            output.put("Keys are passed to the game only while the game asks for them.")
            threading.Thread(target=accept_loop, daemon=True,
                             args=(server, core, {GAME_ORIGIN, *args.dev_origin})).start()
        output.put("Close this window to stop.")

    def read_keys():
        try:
            (fake_reader if args.fake else windows_reader)(core, ready)
        except Exception as e:
            output.put(e)

    print("The keyboard helper is running.", flush=True)
    threading.Thread(target=read_keys, daemon=True).start()
    while True:
        try:
            item = output.get(timeout=0.5)  # the timeout lets Ctrl+C work on Windows
        except queue.Empty:
            continue
        if isinstance(item, Exception):
            raise item
        print(item, flush=True)


def main():
    parser = argparse.ArgumentParser(description="Tells the game which keyboard a key came from.")
    parser.add_argument("--check", action="store_true",
                        help="only show the name of the keyboard that is used")
    parser.add_argument("--dev-origin", action="append", default=[], metavar="URL",
                        help="also accept the game from this address")
    parser.add_argument("--fake", action="store_true", help="fake keyboards, for tests")
    args = parser.parse_args()
    if sys.platform != "win32" and not args.fake:
        print("This program only works on Windows.")
        return 1
    try:
        return run(args)
    except KeyboardInterrupt:
        return 0
    except Exception:
        traceback.print_exc()
        print("Something went wrong. The text above says what.")
        wait_for_enter()
        return 1


if __name__ == "__main__":
    sys.exit(main())
