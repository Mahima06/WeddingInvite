#!/usr/bin/env python3
"""Local test server that mimics vercel.json headers. Run from project root: python3 tools/serve.py
It also answers byte-range requests, which iPhones need before they will play audio."""
import http.server, socket, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))


class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".ics": "text/calendar; charset=utf-8", ".svg": "image/svg+xml",
                      ".woff": "font/woff", ".woff2": "font/woff2",
                      ".m4a": "audio/mp4", ".mp3": "audio/mpeg", ".webp": "image/webp"}

    def end_headers(self):
        if self.path.split("?")[0].endswith(".ics"):
            self.send_header("Content-Disposition", 'inline; filename="aryan-mahima-wedding.ics"')
            self.send_header("Cache-Control", "public, max-age=0, must-revalidate")
        self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    def send_head(self):
        rng = self.headers.get("Range")
        path = self.translate_path(self.path)
        m = re.match(r"bytes=(\d*)-(\d*)$", rng or "")
        if not m or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        start = int(m.group(1)) if m.group(1) else max(0, size - int(m.group(2) or 0))
        end = int(m.group(2)) if m.group(1) and m.group(2) else size - 1
        end = min(end, size - 1)
        if start > end:
            self.send_error(416, "Requested range not satisfiable")
            return None
        f = open(path, "rb")
        f.seek(start)
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        self._remaining = end - start + 1
        return f

    def copyfile(self, source, outputfile):
        left = getattr(self, "_remaining", None)
        if left is None:
            return super().copyfile(source, outputfile)
        while left > 0:
            chunk = source.read(min(65536, left))
            if not chunk:
                break
            outputfile.write(chunk)
            left -= len(chunk)
        self._remaining = None


s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
try: s.connect(("8.8.8.8", 80)); ip = s.getsockname()[0]
except Exception: ip = "your-computer-ip"
print(f"Local:   http://localhost:8000\nOn phone (same Wi-Fi): http://{ip}:8000")
http.server.ThreadingHTTPServer(("0.0.0.0", 8000), H).serve_forever()
