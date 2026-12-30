"""Tests for Unstable-2-players.py. Run: python3 -I test_helper.py (the launcher must not be running)"""
import base64
import contextlib
import ctypes
import importlib.util
import io
import json
import os
import queue
import socket
import statistics
import struct
import subprocess
import sys
import tempfile
import threading
import time
import types
import unittest
from unittest import mock

sys.dont_write_bytecode = True
FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "Unstable-2-players.py")
spec = importlib.util.spec_from_file_location("launcher", FILE)
kh = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kh)

DELL, GMK = "kb-413c-2106", "kb-320f-5055"
BOTH = [{"id": GMK, "name": "GMK87"}, {"id": DELL, "name": "Dell QuietKey"}]
ORIGIN = kh.GAME_ORIGIN

# E0 keys are written as 0xE0xx.
EXPECTED = dict(
    Escape=0x01, Digit1=0x02, Digit2=0x03, Digit3=0x04, Digit4=0x05, Digit5=0x06, Digit6=0x07,
    Digit7=0x08, Digit8=0x09, Digit9=0x0A, Digit0=0x0B, Minus=0x0C, Equal=0x0D, Backspace=0x0E,
    Tab=0x0F, KeyQ=0x10, KeyW=0x11, KeyE=0x12, KeyR=0x13, KeyT=0x14, KeyY=0x15, KeyU=0x16,
    KeyI=0x17, KeyO=0x18, KeyP=0x19, BracketLeft=0x1A, BracketRight=0x1B, Enter=0x1C,
    ControlLeft=0x1D, KeyA=0x1E, KeyS=0x1F, KeyD=0x20, KeyF=0x21, KeyG=0x22, KeyH=0x23,
    KeyJ=0x24, KeyK=0x25, KeyL=0x26, Semicolon=0x27, Quote=0x28, Backquote=0x29, ShiftLeft=0x2A,
    Backslash=0x2B, KeyZ=0x2C, KeyX=0x2D, KeyC=0x2E, KeyV=0x2F, KeyB=0x30, KeyN=0x31, KeyM=0x32,
    Comma=0x33, Period=0x34, Slash=0x35, ShiftRight=0x36, NumpadMultiply=0x37, AltLeft=0x38,
    Space=0x39, CapsLock=0x3A, F1=0x3B, F2=0x3C, F3=0x3D, F4=0x3E, F5=0x3F, F6=0x40, F7=0x41,
    F8=0x42, F9=0x43, F10=0x44, NumLock=0x45, Numpad7=0x47, Numpad8=0x48, Numpad9=0x49,
    NumpadSubtract=0x4A, Numpad4=0x4B, Numpad5=0x4C, Numpad6=0x4D, NumpadAdd=0x4E, Numpad1=0x4F,
    Numpad2=0x50, Numpad3=0x51, Numpad0=0x52, NumpadDecimal=0x53, IntlBackslash=0x56, F11=0x57,
    F12=0x58, NumpadEnter=0xE01C, ControlRight=0xE01D, NumpadDivide=0xE035, AltRight=0xE038,
    Home=0xE047, ArrowUp=0xE048, PageUp=0xE049, ArrowLeft=0xE04B, ArrowRight=0xE04D, End=0xE04F,
    ArrowDown=0xE050, PageDown=0xE051, Insert=0xE052, Delete=0xE053, MetaLeft=0xE05B,
    MetaRight=0xE05C, ContextMenu=0xE05D)


class Parts(unittest.TestCase):
    def test_struct_sizes(self):
        self.assertEqual(ctypes.sizeof(kh.RAWINPUTHEADER), 24)
        self.assertEqual(ctypes.sizeof(kh.RAWKEYBOARD), 16)
        self.assertEqual(ctypes.sizeof(kh.RAWINPUT), 40)
        self.assertEqual(kh.RAWINPUTHEADER.hDevice.offset, 8)
        self.assertEqual(kh.RAWINPUT.keyboard.offset, 24)

    def test_code_table(self):
        self.assertEqual({(c & 0xFF, c > 0xFF): n for n, c in EXPECTED.items()}, kh.CODES)

    def test_raw_records(self):
        raw = kh.make_raw
        self.assertEqual(kh.parse_raw(raw(7, 0x1E, 0, 0x41)), (7, "KeyA", True))
        self.assertEqual(kh.parse_raw(raw(7, 0x1E, 1, 0x41)), (7, "KeyA", False))
        self.assertEqual(kh.parse_raw(raw(2**63 + 5, 0x4B, 3, 0x25)), (2**63 + 5, "ArrowLeft", False))
        for ignored in (raw(0, 0x1E, 0), raw(7, 0xFF, 0), raw(7, 0x1E, 0, 0xFF), raw(7, 0x2A, 2),
                        raw(7, 0x36, 3), raw(7, 0x1D, 4, 0x13), raw(7, 0x70, 0),
                        raw(7, 0x1E, 0, kind=0), b"", raw(7, 0x1E, 0)[:39]):
            self.assertIsNone(kh.parse_raw(ignored))

    def test_grouping(self):
        said = []
        core = kh.Core(said.append)
        core.arrived(list(kh.FAKE_PATHS.items()))
        self.assertEqual(core._devices(), BOTH)
        core.removed(3)
        self.assertEqual(core._devices(), BOTH)
        core.removed(2)
        self.assertEqual(core._devices(), BOTH[1:])
        self.assertEqual(kh.keyboard_from_path(r"\\?\hid#vid_046d&pid_c31c#x"),
                         ("kb-046d-c31c", "Keyboard 046D:C31C"))
        self.assertIsNone(kh.keyboard_from_path(r"\\?\ACPI#PNP0303#x"))
        self.assertIsNone(kh.keyboard_from_path(""))

    def test_stuck_browser_never_delays_keys(self):
        ours, theirs = socket.socketpair()
        core = kh.Core(lambda text: None)
        core.arrived(list(kh.FAKE_PATHS.items()))
        client = kh.Client(ours)
        core.connect(client)
        core.listen(client, True)
        slowest, count = 0, 0
        while client.listening and count < 200000:
            start = time.perf_counter()
            core.raw(kh.make_raw(1, 0x1E, count & 1))
            slowest = max(slowest, time.perf_counter() - start)
            count += 1
        self.assertFalse(client.listening)
        self.assertEqual(ours.fileno(), -1)
        self.assertLessEqual(client.queue.qsize(), kh.MAX_QUEUE)
        self.assertLess(slowest, 0.2)
        theirs.close()


class Game:
    """A small WebSocket client."""

    def __init__(self, origin=ORIGIN, host="127.0.0.1:38917", upgrade=True):
        self.sock = socket.create_connection((kh.HOST, kh.PORT), timeout=3)
        self.sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        head = "GET / HTTP/1.1\r\nHost: %s\r\n" % host
        if origin:
            head += "Origin: %s\r\n" % origin
        if upgrade:
            head += ("Upgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\n"
                     "Sec-WebSocket-Key: %s\r\n" % base64.b64encode(b"the sample nonce").decode())
        self.sock.sendall((head + "\r\n").encode())
        self.reader = kh.Reader(self.sock)
        self.head = self.reader.http_head()
        self.status = int(self.head.split()[1])

    def frame(self):
        first, size = self.reader.exactly(2)
        if size == 126:
            size = struct.unpack("!H", self.reader.exactly(2))[0]
        return first & 15, self.reader.exactly(size)

    def get(self):
        opcode, data = self.frame()
        assert opcode == 1, (opcode, data)
        return json.loads(data)

    def send(self, data, first=0x81):
        if not isinstance(data, bytes):
            data = json.dumps(data).encode()
        size = bytes([0x80 | len(data)]) if len(data) < 126 else struct.pack("!BH", 0xFE, len(data))
        mask = b"\x11\x22\x33\x44"
        self.sock.sendall(bytes([first]) + size + mask
                          + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

    def sync(self):
        """Ping and wait for the pong: everything sent before has been handled."""
        self.send(b"hi", 0x89)
        got = self.frame()
        assert got == (10, b"hi"), got

    def listen(self, on):
        self.send({"t": "listen", "on": on})
        self.sync()


class Running(unittest.TestCase):
    def start(self, *options, command=None, until="Close this window to stop."):
        command = command or [sys.executable, "-I", FILE, "--fake", *options]
        proc = subprocess.Popen(command, text=True,
                                stdin=subprocess.PIPE, stdout=subprocess.PIPE, bufsize=1)
        self.lines = queue.Queue()
        self.said = []

        def read():
            for line in proc.stdout:
                self.lines.put(line.strip())
        thread = threading.Thread(target=read, daemon=True)
        thread.start()

        def stop():
            proc.kill()
            proc.wait()
            thread.join(2)
            proc.stdin.close()
            proc.stdout.close()
        self.addCleanup(stop)
        self.proc = proc
        self.wait_line(until)

    def wait_line(self, text):
        while True:
            line = self.lines.get(timeout=5)
            self.said.append(line)
            if text in line:
                return

    def game(self, **options):
        game = Game(**options)
        self.addCleanup(game.sock.close)
        return game

    def keys(self, *lines):
        self.proc.stdin.write("".join(line + "\n" for line in lines))
        self.proc.stdin.flush()

    def key(self, kb, code, down, repeat=False):
        return {"t": "key", "id": kb, "code": code, "down": down, "repeat": repeat}


class Fake(Running):
    def test_handshake(self):
        self.start("--dev-origin", "http://localhost:5173")
        for origin in ("https://evil.example", None, ORIGIN + "/", "null", ORIGIN.upper()):
            self.assertEqual(self.game(origin=origin).status, 403, origin)
        self.assertEqual(self.game(host="evil.example:38917").status, 403)
        self.assertEqual(self.game(upgrade=False).status, 404)
        self.assertEqual(self.game(origin="http://localhost:5173", host="localhost:38917").status, 101)
        game = self.game()
        self.assertEqual(game.status, 101)
        self.assertIn("Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=", game.head)
        self.assertEqual(game.get(), {"t": "hello", "v": 1, "devices": BOTH})

    def test_keys(self):
        self.start()
        game = self.game()
        game.get()
        self.keys(DELL + " KeyQ down", DELL + " KeyQ up", "unplug " + GMK, "plug " + GMK)
        self.assertEqual(game.get(), {"t": "devices", "devices": BOTH[1:]})  # and no key before it
        self.assertEqual(game.get()["devices"], BOTH)

        for broken in (b"{", b"\xff", b"[" * 4000, [], {"t": "x"}, {"t": "listen", "on": 1}):
            game.send(broken)
        game.listen(True)
        self.keys(DELL + " KeyA down", GMK + " KeyA down", DELL + " KeyA down", GMK + " KeyA up",
                  DELL + " KeyA up", DELL + " KeyA down", GMK + " ArrowUp down", DELL + " KeyA up")
        self.assertEqual([game.get() for _ in range(8)], [
            self.key(DELL, "KeyA", True), self.key(GMK, "KeyA", True),
            self.key(DELL, "KeyA", True, True), self.key(GMK, "KeyA", False),
            self.key(DELL, "KeyA", False), self.key(DELL, "KeyA", True),
            self.key(GMK, "ArrowUp", True), self.key(DELL, "KeyA", False)])

        self.keys(GMK + " KeyB down", "unplug " + GMK, GMK + " KeyB down", "plug " + GMK)
        self.assertEqual([game.get() for _ in range(5)], [
            self.key(GMK, "KeyB", True), self.key(GMK, "ArrowUp", False),
            self.key(GMK, "KeyB", False), {"t": "devices", "devices": BOTH[1:]},
            {"t": "devices", "devices": BOTH}])

        self.keys(DELL + " KeyC down")
        self.assertEqual(game.get(), self.key(DELL, "KeyC", True))
        game.listen(False)
        self.keys(DELL + " KeyD down", DELL + " KeyD up", "unplug " + GMK)
        self.assertEqual(game.get()["t"], "devices")
        game.listen(True)
        self.keys(DELL + " KeyC down")  # held keys were forgotten
        self.assertEqual(game.get(), self.key(DELL, "KeyC", True))

        game.send(b"\x03\xe8", 0x88)
        self.assertEqual(game.frame()[0], 8)
        self.wait_line("has left")
        self.assertNotRegex(" ".join(self.said), r"Key[A-Z]\b|Arrow")

    def test_second_connection_replaces_first(self):
        self.start()
        first = self.game()
        first.get()
        first.listen(True)
        second = self.game()
        self.assertEqual(second.get()["t"], "hello")
        self.assertEqual(first.frame()[0], 8)
        with self.assertRaises(ConnectionError):
            first.frame()
        self.keys(DELL + " KeyA down", "unplug " + GMK)
        self.assertEqual(second.get()["t"], "devices")  # listening starts off again
        second.listen(True)
        self.keys(DELL + " KeyB down")
        self.assertEqual(second.get(), self.key(DELL, "KeyB", True))

    def test_bad_frames_close(self):
        self.start()
        for data, first in ((b"x" * 4097, 0x81), (b"part", 0x01)):
            game = self.game()
            game.get()
            game.send(data, first)
            self.assertEqual(game.frame()[0], 8)
        game = self.game()
        game.get()
        game.sock.sendall(b"\x81\x02{}")  # not masked
        self.assertEqual(game.frame()[0], 8)

    def test_delay(self):
        self.start()
        game = self.game()
        game.get()
        game.listen(True)
        sent = []

        def write():
            begin = time.perf_counter()
            for i in range(180):
                time.sleep(max(0, begin + i / 60 - time.perf_counter()))
                sent.append(time.perf_counter())
                self.keys("%s KeyA %s" % ((DELL, GMK)[i // 2 % 2], ("down", "up")[i % 2]))
        thread = threading.Thread(target=write)
        thread.start()
        delays = []
        for i in range(180):
            message = game.get()
            delays.append(time.perf_counter() - sent[i])
            self.assertEqual(message, self.key((DELL, GMK)[i // 2 % 2], "KeyA", i % 2 == 0))
        thread.join()
        print("\ndelay in ms: median %.2f, highest %.2f"
              % (statistics.median(delays) * 1000, max(delays) * 1000))
        self.assertLess(statistics.median(delays), 0.01)
        self.assertLess(max(delays), 0.1)

    def test_check_shows_names_only(self):
        self.start("--check")
        self.keys(DELL + " KeyA down", DELL + " KeyA up", DELL + " KeyB down", GMK + " KeyC down")
        self.wait_line("GMK87")
        self.assertEqual(self.said[-2:], ["Dell QuietKey", "GMK87"])

    def test_port_taken(self):
        self.start()
        second = subprocess.run([sys.executable, "-I", FILE, "--fake"], input="\n", text=True,
                                capture_output=True, timeout=5)
        self.assertIn("already running", second.stdout)
        self.assertEqual(second.returncode, 1)


# Runs the launcher with stand-ins for the Windows parts. Each step is printed.
DRIVER = r"""
import argparse, importlib.util, sys, types
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("launcher", sys.argv[1])
kh = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kh)
kh.CLOSE_AFTER = float(sys.argv[2])
kh.windows_reader = kh.fake_reader
kh.set_up_shortcut = lambda: print("ASKED", flush=True)
kh.find_edge = lambda: "edge.exe"
kh.subprocess = types.SimpleNamespace(
    DEVNULL=None, Popen=lambda command, **options: print("STARTED", command, flush=True))
if "nosleep" in sys.argv:
    kh.time.sleep = lambda seconds: print("SLEPT", seconds, flush=True)
sys.exit(kh.run(argparse.Namespace(check=False, fake=False, dev_origin=[],
                                   no_open="noopen" in sys.argv)))
"""
STARTED = "STARTED ['edge.exe', '--new-window', '%s/?menu=simple&play=2']" % ORIGIN


class Launcher(Running):
    def launch(self, seconds, *words, until="STARTED"):
        self.start(command=[sys.executable, "-I", "-c", DRIVER, FILE, str(seconds), *words],
                   until=until)

    def test_opens_then_closes_after_leaving(self):
        self.launch(1.5)
        self.assertEqual(self.said[0], "ASKED")
        self.assertEqual(self.said[-1], STARTED)
        self.assertIn("choose Allow", " ".join(self.said))
        time.sleep(2.2)
        self.assertIsNone(self.proc.poll())  # never before the first connection
        game = self.game()
        game.get()
        time.sleep(2.2)
        self.assertIsNone(self.proc.poll())
        game.sock.close()
        self.wait_line("has left")
        self.wait_line("closes in")
        game = self.game()  # a quick return
        self.assertEqual(game.get()["t"], "hello")
        time.sleep(2.2)
        self.assertIsNone(self.proc.poll())
        game.sock.close()
        left = time.monotonic()
        self.assertEqual(self.proc.wait(5), 0)
        self.assertGreater(time.monotonic() - left, 1.4)

    def test_port_taken_opens_the_game(self):
        self.start()
        second = subprocess.run([sys.executable, "-I", "-c", DRIVER, FILE, "45", "nosleep"],
                                input="", text=True, capture_output=True, timeout=5)
        self.assertEqual(second.returncode, 0, second.stderr)
        self.assertIn("running already", second.stdout)
        self.assertEqual(second.stdout.splitlines()[-2:], [STARTED, "SLEPT 6"])

    def stays_quiet(self):
        game = self.game()
        game.get()
        game.sock.close()
        self.wait_line("has left")
        time.sleep(1.2)
        self.assertIsNone(self.proc.poll())
        self.proc.kill()
        self.proc.wait()
        time.sleep(0.1)
        text = " ".join(self.said + list(self.lines.queue))
        for word in ("ASKED", "STARTED", "closes in", "shortcut", "Opening"):
            self.assertNotIn(word, text)

    def test_no_open(self):
        self.launch(0.1, "noopen", until="Close this window to stop.")
        self.stays_quiet()

    def test_fake_is_like_no_open(self):
        # The same stand-ins, but started with --fake through main().
        code = DRIVER.split("sys.exit(")[0] + 'sys.argv[1:] = ["--fake"]\nsys.exit(kh.main())\n'
        self.start(command=[sys.executable, "-I", "-c", code, FILE, "0.1"])
        self.stays_quiet()


class Countdown(unittest.TestCase):
    def test_texts(self):
        core, out = kh.Core(lambda text: None), io.StringIO()
        with mock.patch.object(kh.time, "monotonic") as now, contextlib.redirect_stdout(out):
            countdown = kh.Countdown(core, kh.CLOSE_AFTER)
            now.return_value = 1000
            self.assertFalse(countdown.finished())
            core.left_at = 1000
            for second in range(45):
                now.return_value = 1000 + second
                self.assertFalse(countdown.finished())
            now.return_value = 1045
            self.assertTrue(countdown.finished())
        self.assertEqual(out.getvalue().split("\n")[:-1],
                         ["This window closes in %d seconds." % n for n in (45, 30, 15, 5)])


class Windows(unittest.TestCase):
    """Edge and the shortcut, with stand-ins."""

    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.dir = os.path.join(temp.name, "it's a $HOME \u00e9")
        self.app = os.path.join(self.dir, "local", "Unstable2Players")
        self.copy = os.path.join(self.app, "Unstable-2-players.py")
        self.me = self.write("downloads/Unstable-2-players (1).py", b"one")
        self.registry = {}
        self.typed = []
        self.use(mock.patch.dict(os.environ, {
            "LOCALAPPDATA": os.path.join(self.dir, "local"), "SystemRoot": self.dir,
            "ProgramFiles": os.path.join(self.dir, "pf"),
            "ProgramFiles(x86)": os.path.join(self.dir, "pf86")}))

        def query(hive, path):
            assert path == r"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe"
            if hive not in self.registry:
                raise FileNotFoundError
            return self.registry[hive]
        self.use(mock.patch.dict(sys.modules, {
            "winreg": types.SimpleNamespace(HKEY_CURRENT_USER="user", HKEY_LOCAL_MACHINE="machine",
                                            QueryValue=query),
            "msvcrt": types.SimpleNamespace(kbhit=lambda: False,
                                            getwch=lambda: self.typed.pop(0))}))
        self.use(mock.patch.object(kh, "__file__", self.me))
        self.run_ = self.use(mock.patch.object(kh.subprocess, "run"))
        self.popen = self.use(mock.patch.object(kh.subprocess, "Popen"))
        self.browser = self.use(mock.patch.object(kh.webbrowser, "open", return_value=True))

    def use(self, patch):
        self.addCleanup(patch.stop)
        return patch.start()

    def write(self, name, data=b""):
        path = os.path.join(self.dir, *name.split("/"))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(data)
        return path

    def read(self, path):
        with open(path, "rb") as f:
            return f.read()

    def set_up(self):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            kh.set_up_shortcut()
        return out.getvalue()

    def test_find_edge(self):
        self.assertIsNone(kh.find_edge())
        pf = self.write("pf/Microsoft/Edge/Application/msedge.exe")
        self.assertEqual(kh.find_edge(), pf)
        pf86 = self.write("pf86/Microsoft/Edge/Application/msedge.exe")
        self.assertEqual(kh.find_edge(), pf86)
        self.registry["machine"] = self.write("machine/msedge.exe")
        self.assertEqual(kh.find_edge(), self.registry["machine"])
        user = self.write("user/msedge.exe")
        self.registry["user"] = '"%s"' % user
        self.assertEqual(kh.find_edge(), user)
        self.registry["user"] = "gone.exe"
        self.assertEqual(kh.find_edge(), self.registry["machine"])

    def test_open_game(self):
        address = "https://uustorymode2d-ten.vercel.app/?menu=simple&play=2"
        kh.open_game()
        self.browser.assert_called_once_with(address)
        self.popen.assert_not_called()
        edge = self.registry["user"] = self.write("user/msedge.exe")
        kh.open_game()
        self.assertEqual(self.popen.call_args.args, ([edge, "--new-window", address],))
        self.assertFalse(self.popen.call_args.kwargs.get("shell"))
        self.assertEqual(self.popen.return_value.mock_calls, [])  # not waited for
        self.assertEqual(self.browser.call_count, 1)
        self.popen.side_effect = OSError
        kh.open_game()
        self.assertEqual(self.browser.call_count, 2)

    def test_shortcut_yes(self):
        self.typed = ["y"]
        self.assertIn("Y or N", self.set_up())
        self.assertEqual(self.read(self.copy), b"one")
        icon = self.read(os.path.join(self.app, "mace.ico"))
        self.assertEqual(icon[:6], b"\0\0\1\0\4\0")
        self.assertEqual([icon[6 + 16 * i] for i in range(4)], [16, 32, 48, 0])
        command = self.run_.call_args.args[0]
        self.assertTrue(command[0].endswith("powershell.exe"))
        self.assertEqual(command[1:], ["-NoProfile", "-NonInteractive", "-Command",
                                       kh.SHORTCUT_SCRIPT])
        self.assertNotIn(self.dir, kh.SHORTCUT_SCRIPT)
        env = self.run_.call_args.kwargs["env"]
        self.assertEqual(env["UNSTABLE_NAME"], "Unstable, 2 players.lnk")
        self.assertEqual(env["UNSTABLE_PYTHON"], sys.executable)
        self.assertEqual(env["UNSTABLE_ARGUMENTS"], '"%s"' % os.path.realpath(self.copy))
        self.assertEqual(self.set_up(), "")  # not asked twice
        self.assertEqual(self.run_.call_count, 1)
        with mock.patch.object(kh, "__file__", self.copy):
            self.assertEqual(self.set_up(), "")
            os.remove(os.path.join(self.app, "shortcut.txt"))
            self.assertEqual(self.set_up(), "")  # the copy itself never asks

    def test_copy_is_updated_only_by_a_newer_file(self):
        self.typed = ["Y"]
        self.set_up()
        date = os.stat(self.me).st_mtime
        self.write("downloads/Unstable-2-players (1).py", b"two")
        os.utime(self.me, (date - 60, date - 60))
        self.assertEqual(self.set_up(), "")
        self.assertEqual(self.read(self.copy), b"one")
        os.utime(self.me, (date + 60, date + 60))
        self.assertEqual(self.set_up(), "")
        self.assertEqual(self.read(self.copy), b"two")

    def test_shortcut_no(self):
        for key in ("n", "\r"):
            self.typed = [key]
            self.assertIn("Y or N", self.set_up())
            self.assertEqual(self.set_up(), "")
            self.assertFalse(os.path.exists(self.copy))
            os.remove(os.path.join(self.app, "shortcut.txt"))
        self.run_.assert_not_called()

    def test_shortcut_fails(self):
        for problem in (OSError(), subprocess.CalledProcessError(1, "x"),
                        subprocess.TimeoutExpired("x", 30)):
            self.run_.side_effect = problem
            self.typed = ["y"]
            lines = self.set_up().splitlines()  # asked again, because there is no shortcut yet
            self.assertEqual(len(lines), 2)
            self.assertIn("could not", lines[1])
        with mock.patch.dict(os.environ):
            del os.environ["LOCALAPPDATA"]
            self.assertIn("could not", self.set_up())


if __name__ == "__main__":
    unittest.main()
