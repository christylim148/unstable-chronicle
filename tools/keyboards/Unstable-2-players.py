"""Starts Unstable for two players: opens the game and tells it which keyboard a key came from.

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
import os
import queue
import re
import socket
import struct
import subprocess
import sys
import threading
import time
import traceback
import webbrowser

HOST, PORT = "127.0.0.1", 38917
GAME_ORIGIN = "https://uustorymode2d-ten.vercel.app"
# the other two addresses of the same game: the second one that Vercel gave it, and the old one
GAME_ORIGINS = (GAME_ORIGIN, "https://uustorymode2d.vercel.app", "https://uustorymode2d.netlify.app")
GAME_URL = GAME_ORIGIN + "/?menu=simple&play=2"
TITLE = "Unstable, 2 players"
CLOSE_AFTER = 45  # seconds after the game has left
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
        self.left_at = None  # when the game left, None while connected or before the first time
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
            self.left_at = None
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
            self.left_at = time.monotonic()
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


# ---------- Opening the game ----------

def find_edge():
    import winreg
    for hive in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
        try:
            path = winreg.QueryValue(
                hive, r"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe")
        except OSError:
            continue
        path = (path or "").strip("\" ")
        if os.path.isfile(path):
            return path
    for name in ("ProgramFiles(x86)", "ProgramFiles"):
        path = os.path.join(os.environ.get(name, ""), "Microsoft", "Edge", "Application",
                            "msedge.exe")
        if os.environ.get(name) and os.path.isfile(path):
            return path
    return None


def open_game():
    edge = find_edge()
    if edge:
        try:
            subprocess.Popen([edge, "--new-window", GAME_URL], stdin=subprocess.DEVNULL,
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return
        except OSError:
            pass
    if not webbrowser.open(GAME_URL):
        print("The game did not open. Open this address in Edge: " + GAME_URL, flush=True)


# ---------- Desktop shortcut ----------

SHORTCUT_SCRIPT = """
$ErrorActionPreference = 'Stop'
$desktop = [Environment]::GetFolderPath('Desktop')
if (-not $desktop) { throw 'no desktop folder' }
$file = [IO.Path]::Combine($desktop, $env:UNSTABLE_NAME)
$link = (New-Object -ComObject WScript.Shell).CreateShortcut($file)
$link.TargetPath = $env:UNSTABLE_PYTHON
$link.Arguments = $env:UNSTABLE_ARGUMENTS
$link.WorkingDirectory = $env:UNSTABLE_FOLDER
$link.IconLocation = $env:UNSTABLE_ICON + ',0'
$link.Save()
"""


def make_shortcut(program, icon):
    # The real paths matter: Python from the Microsoft Store shows files in a different place.
    program, icon = os.path.realpath(program), os.path.realpath(icon)
    powershell = os.path.join(os.environ["SystemRoot"], "System32", "WindowsPowerShell", "v1.0",
                              "powershell.exe")
    env = dict(os.environ, UNSTABLE_NAME=TITLE + ".lnk", UNSTABLE_PYTHON=sys.executable,
               UNSTABLE_ARGUMENTS='"%s"' % program, UNSTABLE_FOLDER=os.path.dirname(program),
               UNSTABLE_ICON=icon)
    subprocess.run([powershell, "-NoProfile", "-NonInteractive", "-Command", SHORTCUT_SCRIPT],
                   env=env, check=True, timeout=30, stdin=subprocess.DEVNULL,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                   creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))


def copy_program(source, target):
    """Copy with the same file date, so that a newer download can be recognised later."""
    with open(source, "rb") as f:
        data = f.read()
    with open(target + ".new", "wb") as f:
        f.write(data)
    date = os.stat(source).st_mtime_ns
    os.utime(target + ".new", ns=(date, date))
    os.replace(target + ".new", target)


def ask_yes_no(question):
    import msvcrt
    while msvcrt.kbhit():  # forget keys pressed before the question
        msvcrt.getwch()
    print(question, flush=True)
    key = msvcrt.getwch()
    while msvcrt.kbhit():  # special keys arrive as two characters
        msvcrt.getwch()
    return key in ("y", "Y")


def set_up_shortcut():
    """Ask once about the shortcut. After a yes, keep the copy it starts up to date."""
    try:
        folder = os.path.join(os.environ["LOCALAPPDATA"], "Unstable2Players")
        program = os.path.join(folder, "Unstable-2-players.py")
        icon = os.path.join(folder, "mace.ico")
        answer_file = os.path.join(folder, "shortcut.txt")
        me = os.path.realpath(__file__)
        if os.path.exists(program) and os.path.samefile(me, program):
            return
        if os.path.exists(answer_file):
            with open(answer_file) as f:
                wanted = f.read().strip() == "yes"
            if wanted and (not os.path.exists(program)
                           or os.stat(me).st_mtime_ns > os.stat(program).st_mtime_ns):
                copy_program(me, program)
            return
        wanted = ask_yes_no("Put a shortcut on your desktop? Y or N")
        os.makedirs(folder, exist_ok=True)
        if wanted:
            copy_program(me, program)
            with open(icon, "wb") as f:
                f.write(base64.b64decode(ICON))
            make_shortcut(program, icon)
            print("The shortcut is on your desktop.", flush=True)
        with open(answer_file, "w") as f:
            f.write("yes" if wanted else "no")
    except Exception:
        print("The shortcut could not be set up, but you can still play.", flush=True)


# The Minecraft mace, 16, 32, 48 and 256 pixels
ICON = (
    "AAABAAQAEBAAAAEAIACLAQAARgAAACAgAAABACAAqgEAANEBAAAwMAAAAQAgAMEBAAB7AwAAAAAAAAEAIABhBAAAPAUA"
    "AIlQTkcNChoKAAAADUlIRFIAAAAQAAAAEAgGAAAAH/P/YQAAAVJJREFUeNqdkj1LQmEYhq9TTtJQIdlyFOzrKLQJkZPY"
    "YDSEChWEmwRJ0N7Q1BA0tUQ0RAk5ROHWEIa1BX0NNpxMc9AhRPz4Bb4N5kGlY+o9vcNz3S/PxQNdxOMNCI83IOgnHm9A"
    "nERi4v7tWytZCYa1t+E/eG09yF08DsDu/hGZtCpSapJqpQzAQDdwSk2Sz+f5fH8kcp2gWimTy6qSbkEzXCoWWPavIssy"
    "07Pz7O1sMedyY7HZO6/w+vzCjKKAogBoMECpWGDO5QYQfxYkbmMS1CWNjZuRZVmDM2mV4ZFRbVbqJNFis4vFJT+Z9EcL"
    "bDKZyaRVcllVGtSDfaFDseDeJHZ1QE3UMBqHqIlaC6zrwBc6FA6rk8uHaH3wV1g7rPvzTfRJTHjCon2dhvme4a7SL2xo"
    "3LTD6mT79IyvxLHUUwHA5JTCxflGZzk6kZrF9FPwA07Np3QqbDO3AAAAAElFTkSuQmCCiVBORw0KGgoAAAANSUhEUgAA"
    "ACAAAAAgCAYAAABzenr0AAABcUlEQVR42t2XvUvDQByGnxP/AD+qcYmC+BEFN0EMiJJFcVJRBCk4SAcR3B2cHFxdxElU"
    "0KEg7lIpnQRRF5corQ5uIn78B3HpYe+wTa1Vc3235HLD897vfY8IqiRvfCYofE6fnohy9tXxz6qvFvn8QhyAnoFhuRQU"
    "OjEXXw4AXp6fFIfMdUAnP0ullPX1zW0Aclk/ALjzbwB4f3s1fAaKkUvCXsdRvj84TgOwOOsB8Pjgi0g5IH5KLqfaHRkF"
    "wLZtJQ0baysANLdYAFycZxQnzJuB68sr9ay1M9fJpaRTQ+6Y0hPmOPDZ7Wrnt7ZZytnr5LmsD0BDY1M07wJR6cb2zr4A"
    "YGJyOk96W5I8FrOU9+amYGppKwDo7xgE4HA/8SVpGLl5d4FOnswcqUT5mZAKIzcnBZI84bkArO7uAXCf3hGl0iFVjDz6"
    "DnyXvFJFz4G/Io9OD+h/NDLnv00evSbs6naUbg/Lb+2kQG+uchusZhz4AChynlIPEKACAAAAAElFTkSuQmCCiVBORw0K"
    "GgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAABiElEQVR42mNkoCNwcg/6j0183851jOSaycQwxMGQ9wALPZNNeFQM"
    "XFxN1xJZ2X9sySk0JhMu/vb1S6xJbjQJDcskhCvZ7Nm9G6v62vapcPad29fhem9evwQX//D+3WgpNLyTEDHJBjlJqGto"
    "YDVn4Zp9cHZ8iBOc/ejedcbRJDQYASOtkw1yBWRlaw9ny8rKYq3Umiuz4WxhUXE4++SxA1iT02gSGjal0NnTZ7CXMDhK"
    "G1zJBhkgJz9zKwesbafRJDSkkxBqTwp7b0tMQhxryYMr2dy5fR3OFhAUGu2RDe+KDBeQU9KEJycPr0Ck5HGDpGQjIiKO"
    "Vc1oRTYsK7KA5AnwZKMlbwIXX7IglWDyIDXZjJZCwyYJ4Uo2Kw8sxR71SKUTMiA12YwmoSFdkSEnm1QnK7h43tz5cPbd"
    "fdMJmiuHIzkRk2xGk9CQS0LUSjajMTCiktBgTjajSWhQtYVwTX0it20GW7IZTUKDtjmtoqqBtSdFavtkNAZGVEWGq1lL"
    "SRN3NAZGkgcAhtSecq+5shwAAAAASUVORK5CYIKJUE5HDQoaCgAAAA1JSERSAAABAAAAAQAIBgAAAFxyqGYAAAQoSURB"
    "VHja7d2/S9RxHMfxvnF/QD8sW05BSk/BTQiFKG4xmkqKIISGcIigvaGpobUlmiIDG4JwF+NwCqJaWq7QHNxErP6D6w/I"
    "qRfxue/d47F//H7vIz753PD+WB2DQHtxqVfy+Z2N9cpv4d8dtwUgAIAAAAIACAAgAIAAAAIACAAgAIAAAAIACAAgAIAA"
    "AP2qYQuGWzrPf/vOcvT8ydn59CNE75/eJ3Br+X70/MOD/WMl398JAHwFAAQAEABAAAABAAQAEABAAAABAAQAEABAAAAB"
    "AAQA6FvuA6i50vP87zc3i37+x0+fR+t3trvR/n3vfo2e//vXTycAQAAAAQAEABAAQAAAAQAEABAAQAAAAQAEABAAQAAA"
    "AQCO4j6Awuo+z5/Ow0+1WkX3//W7TrT+7s12tH5vt1s5AQACAAgAIACAAAACAAgAIACAAAACAAgAIACAAAACAAgAcITK"
    "FmTqPs9/eLAfrV+4dDla32w2o/WTs/PR+iePHkTrT58ZjdZ//LAVrU/vE3ACAF8BAAEABAAQAEAAAAEABAAQAEAAAAEA"
    "BAAQAEAAAAEA+lbDFpT15dPnaP1Uq5W9QLo+VHqeP5Xep3Bx4Ur6CtF9FE4A4CsAIACAAAACAAgAIACAAAACAAgAIACA"
    "AAACAAgAIABA33IfQKizsV5lP2GpV/L9z57L/r99s9mM1pee59/Z7kbrT5w85QQACAAgAIAAAAIACAAgAIAAAAIACAAg"
    "AIAAAAIACAAgAMD/UNmCehubmI7uE7h67Ub0/J3tb0U/f+l5/pGR0aLvv7fbjf6GnQDAVwBAAAABAAQAEABAAAABAAQA"
    "EABAAAABAAQAEABAAIC+1bAFZV2/9yya558Zn4uev7a6Eq0vPU8/7PP8TgCAAAACAAgAIACAAAACAAgAIACAAIAAAAIA"
    "CAAgAIAAAAPLfQCh0vP8b7feROvjefSJ6V7J/R/2eX4nAEAAAAEABAAQAEAAAAEABAAQAEAAQAAAAQAEABAAQACAgVUN"
    "+wak8/wr7YXo+Q9fvorW/+i8qPXvcKzwfQJ1n+d3AgAEABAAQAAAAQAEABAAQAAAAQAEAAQAEABAAAABAAQAGFi1n4U2"
    "zw9OAIAAAAIACAAgAIAAAAIACAAgACAAgAAAAgAIACAAgAAAA6j4LLp5fnACAAQAEABAAAABAAQAEABAAAABAAQAEABA"
    "AAABAAQAEADgL4324lKv5AvMjM9F683zgxMAIACAAAACAAgAIACAAAACAAgACAAgAIAAAAIACAAgAMAAaqQ/4PyFVrR+"
    "bXUlWr+32zXPD04AgAAAAgAIACAAgAAAAgAIAAiALQABAAQAEABAAAABAAQAGDTV2MR0r84fwH0A4AQACAAgAIAAAAIA"
    "CAAgAIAAAAIAAgAIACAAgAAAAgAIADCA/gB2N6ASH7CNfAAAAABJRU5ErkJggg=="
)


# ---------- Start ----------

def wait_for_enter():
    try:
        input("Press Enter to close.")
    except (EOFError, KeyboardInterrupt):
        pass


class Countdown:
    """Says when to close: some time after the game left, never before it first connected."""

    def __init__(self, core, seconds):
        self.core, self.seconds = core, seconds
        self.shown = None

    def finished(self):
        left_at = self.core.left_at
        if left_at is None:
            self.shown = None
            return False
        remaining = left_at + self.seconds - time.monotonic()
        if remaining <= 0:
            return True
        for step in (5, 15, 30, self.seconds):
            if remaining <= step:
                if step != self.shown:
                    self.shown = step
                    print("This window closes in %d seconds." % step, flush=True)
                break
        return False


def run(args):
    launch = not (args.check or args.fake or args.no_open)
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
            if launch:
                print("The launcher is probably running already. Opening only the game.")
                print("This window closes in a few seconds. Keep the other one open.", flush=True)
                open_game()
                time.sleep(6)
                return 0
            print("The keyboard helper is probably already running (port %d is in use)." % PORT)
            print("Look for its other window.")
            wait_for_enter()
            return 1
    if launch:
        set_up_shortcut()
    countdown = Countdown(core, CLOSE_AFTER)

    def ready():
        if not core._devices():
            output.put("No keyboards found yet. Plug one in.")
        if args.check:
            output.put("Press keys on each keyboard. Its name appears here, never the key.")
        else:
            if not launch:
                output.put("Go back to the game and press Connect keyboards.")
            output.put("Keys are passed to the game only while the game asks for them.")
            threading.Thread(target=accept_loop, daemon=True,
                             args=(server, core, {*GAME_ORIGINS, *args.dev_origin})).start()
        if launch:
            output.put("Opening the game in Edge.")
            output.put("If Edge asks whether the page may reach apps on this device, choose Allow.")
            output.put("Leave this window open while you play.")
            output.put(open_game)  # done by the printing thread, so it cannot delay the keys
        else:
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
            if launch and countdown.finished():
                return 0
            continue
        if isinstance(item, Exception):
            raise item
        if callable(item):
            item()
        else:
            print(item, flush=True)


def main():
    parser = argparse.ArgumentParser(description="Starts Unstable for two players.")
    parser.add_argument("--check", action="store_true",
                        help="only show the name of the keyboard that is used")
    parser.add_argument("--dev-origin", action="append", default=[], metavar="URL",
                        help="also accept the game from this address")
    parser.add_argument("--fake", action="store_true", help="fake keyboards, for tests")
    parser.add_argument("--no-open", action="store_true",
                        help="only pass on the keys: open nothing, ask nothing, never close")
    args = parser.parse_args()
    if sys.platform != "win32" and not args.fake:
        print("This program only works on Windows.")
        return 1
    try:
        if sys.platform == "win32":
            ctypes.windll.kernel32.SetConsoleTitleW(TITLE)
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
