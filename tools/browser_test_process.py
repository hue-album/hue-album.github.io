"""Own an isolated Chromium process tree for hue's browser tests."""
import ctypes
import os
import signal
import subprocess
import tempfile
import time
from contextlib import ExitStack, contextmanager, suppress


@contextmanager
def browser_process(args):
    options = ["--disable-extensions", "--disable-sync", "--no-default-browser-check"]
    args = [*args, *(option for option in options if option not in args)]
    if os.name == "nt":
        with windows_browser_job(args) as pid:
            yield pid
        return

    process = subprocess.Popen(args, stdout=subprocess.DEVNULL,
                               stderr=subprocess.DEVNULL, start_new_session=True)
    try:
        yield process.pid
    finally:
        with suppress(ProcessLookupError):
            os.killpg(process.pid, signal.SIGKILL)
        process.wait(timeout=10)


@contextmanager
def windows_browser_job(args):
    """Create Edge in a kill-on-close Job Object atomically, including on hard abort."""
    from ctypes import wintypes as w

    class BasicLimits(ctypes.Structure):
        _fields_ = [
            ("process_time", ctypes.c_int64), ("job_time", ctypes.c_int64),
            ("flags", w.DWORD), ("min_working_set", ctypes.c_size_t),
            ("max_working_set", ctypes.c_size_t), ("active_limit", w.DWORD),
            ("affinity", ctypes.c_size_t), ("priority", w.DWORD),
            ("scheduling", w.DWORD),
        ]

    class ExtendedLimits(ctypes.Structure):
        _fields_ = [("basic", BasicLimits), ("io", ctypes.c_uint64 * 6),
                    ("memory", ctypes.c_size_t * 4)]

    class Accounting(ctypes.Structure):
        _fields_ = [("times", ctypes.c_int64 * 4), ("faults", w.DWORD),
                    ("total", w.DWORD), ("active", w.DWORD), ("terminated", w.DWORD)]

    class StartupInfo(ctypes.Structure):
        _fields_ = [
            ("size", w.DWORD), ("reserved", w.LPWSTR), ("desktop", w.LPWSTR),
            ("title", w.LPWSTR), ("window", w.DWORD * 8), ("show", w.WORD),
            ("reserved_bytes", w.WORD), ("reserved_pointer", ctypes.c_void_p),
            ("input", w.HANDLE), ("output", w.HANDLE), ("error", w.HANDLE),
        ]

    class StartupInfoEx(ctypes.Structure):
        _fields_ = [("info", StartupInfo), ("attributes", ctypes.c_void_p)]

    class ProcessInfo(ctypes.Structure):
        _fields_ = [("process", w.HANDLE), ("thread", w.HANDLE),
                    ("pid", w.DWORD), ("tid", w.DWORD)]

    kernel = ctypes.WinDLL("kernel32", use_last_error=True)

    def bind(name, result, *arguments):
        func = getattr(kernel, name)
        func.argtypes = arguments
        func.restype = result
        return func

    pointer = ctypes.c_void_p
    size = ctypes.c_size_t
    create_job = bind("CreateJobObjectW", w.HANDLE, pointer, w.LPCWSTR)
    set_job = bind("SetInformationJobObject", w.BOOL, w.HANDLE, ctypes.c_int, pointer, w.DWORD)
    query_job = bind("QueryInformationJobObject", w.BOOL, w.HANDLE, ctypes.c_int, pointer, w.DWORD, pointer)
    terminate_job = bind("TerminateJobObject", w.BOOL, w.HANDLE, w.UINT)
    close = bind("CloseHandle", w.BOOL, w.HANDLE)
    init = bind("InitializeProcThreadAttributeList", w.BOOL, pointer, w.DWORD, w.DWORD,
                ctypes.POINTER(size))
    update = bind("UpdateProcThreadAttribute", w.BOOL, pointer, w.DWORD, size, pointer,
                  size, pointer, pointer)
    delete = bind("DeleteProcThreadAttributeList", None, pointer)
    create = bind("CreateProcessW", w.BOOL, w.LPCWSTR, w.LPWSTR, pointer, pointer,
                  w.BOOL, w.DWORD, pointer, w.LPCWSTR, ctypes.POINTER(StartupInfoEx),
                  ctypes.POINTER(ProcessInfo))

    def checked(success):
        if not success:
            raise ctypes.WinError(ctypes.get_last_error())

    with ExitStack() as cleanup:
        job = create_job(None, None)
        checked(job)
        cleanup.callback(close, job)
        limits = ExtendedLimits()
        limits.basic.flags = 0x2000  # JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
        checked(set_job(job, 9, ctypes.byref(limits), ctypes.sizeof(limits)))

        required = size()
        init(None, 1, 0, ctypes.byref(required))
        attributes = ctypes.create_string_buffer(required.value)
        checked(init(attributes, 1, 0, ctypes.byref(required)))
        cleanup.callback(delete, attributes)
        jobs = (w.HANDLE * 1)(job)
        checked(update(attributes, 0, 0x0002000D, jobs, ctypes.sizeof(jobs), None, None))
        startup = StartupInfoEx()
        startup.info.size = ctypes.sizeof(startup)
        startup.attributes = ctypes.cast(attributes, pointer)
        process = ProcessInfo()
        command = ctypes.create_unicode_buffer(subprocess.list2cmdline(args))
        # EXTENDED_STARTUPINFO_PRESENT | CREATE_NO_WINDOW
        checked(create(args[0], command, None, None, False, 0x00080000 | 0x08000000,
                       None, None, ctypes.byref(startup), ctypes.byref(process)))
        cleanup.callback(close, process.process)
        close(process.thread)

        try:
            yield process.pid
        finally:
            checked(terminate_job(job, 1))
            accounting = Accounting()
            deadline = time.monotonic() + 8
            while True:
                checked(query_job(job, 1, ctypes.byref(accounting), ctypes.sizeof(accounting), None))
                if not accounting.active:
                    break
                if time.monotonic() >= deadline:
                    raise TimeoutError("Chromium Job Object did not drain")
                time.sleep(.05)


def stop_test_server(server, thread):
    try:
        server.shutdown()
    finally:
        server.server_close()
        thread.join(timeout=5)

@contextmanager
def test_http_server(start, *args, **kwargs):
    state = start(*args, **kwargs)
    try:
        yield state
    finally:
        stop_test_server(*state[:2])


@contextmanager
def test_cdp(connect, url):
    client = connect(url)
    try:
        yield client
    finally:
        client.close()


@contextmanager
def test_profile(prefix):
    profile = tempfile.TemporaryDirectory(prefix=prefix)
    try:
        yield profile.name
    finally:
        # Windows can retain a transient file lock just after the Job drains.
        for attempt in range(12):
            try:
                profile.cleanup()
                break
            except PermissionError:
                if attempt == 11:
                    raise
                time.sleep(.15)
