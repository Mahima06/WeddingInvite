#!/usr/bin/env python3
"""Local test server that mimics vercel.json headers. Run from project root: python3 tools/serve.py"""
import http.server, socket, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        if self.path.split("?")[0].endswith(".ics"):
            self.send_header("Content-Disposition", 'inline; filename="aryan-mahima-wedding.ics"')
            self.send_header("Cache-Control", "public, max-age=0, must-revalidate")
        super().end_headers()
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".ics": "text/calendar; charset=utf-8", ".svg": "image/svg+xml", ".woff": "font/woff", ".woff2": "font/woff2"}
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
try: s.connect(("8.8.8.8", 80)); ip = s.getsockname()[0]
except Exception: ip = "your-computer-ip"
print(f"Local:   http://localhost:8000\nOn phone (same Wi-Fi): http://{ip}:8000")
http.server.ThreadingHTTPServer(("0.0.0.0", 8000), H).serve_forever()
