"""Local album preview with byte-range seeking for MP3 playback."""
import argparse
import functools
import http.server
from pathlib import Path
import re
import webbrowser


class AlbumHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = Path(self.translate_path(self.path))
        request = self.headers.get("Range", "")
        match = re.fullmatch(r"bytes=(\d*)-(\d*)", request.strip())
        if not match or path.suffix.lower() != ".mp3" or not path.is_file():
            return super().do_GET()
        first, last = match.groups()
        size = path.stat().st_size
        start = int(first) if first else max(0, size - int(last or 0))
        end = min(int(last), size - 1) if first and last else size - 1
        if start > end:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return
        remaining = end - start + 1
        self.send_response(206)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Type", "audio/mpeg")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(remaining))
        self.end_headers()
        with path.open("rb") as stream:
            stream.seek(start)
            while remaining:
                chunk = stream.read(min(65536, remaining))
                if not chunk:
                    break
                self.wfile.write(chunk)
                remaining -= len(chunk)

    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass  # Switching tracks cancels pending audio reads.


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    handler = functools.partial(AlbumHandler, directory=str(Path(__file__).resolve().parents[1]))
    with http.server.ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(url, flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
