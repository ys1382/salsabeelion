#!/usr/bin/env python3
"""
RPG serve.py — static server for the Stardew-style Phaser 3 game.

Usage:
  python3 serve.py [PORT]

Defaults: PORT=8074
"""
import http.server
import os
import ssl
import sys

PORT     = int(sys.argv[1]) if len(sys.argv) > 1 else 8074
KEY_PEM  = sys.argv[2] if len(sys.argv) > 2 else None
CERT_PEM = sys.argv[3] if len(sys.argv) > 3 else None
WWW_DIR  = os.path.join(os.path.dirname(__file__), "www")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WWW_DIR, **kwargs)

    def log_message(self, fmt, *args):
        print(f"  {self.command} {self.path} → {args[1] if len(args) > 1 else ''}")


if __name__ == "__main__":
    server = http.server.HTTPServer(("", PORT), Handler)
    if KEY_PEM and CERT_PEM and os.path.isfile(KEY_PEM) and os.path.isfile(CERT_PEM):
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain(CERT_PEM, KEY_PEM)
        server.socket = ctx.wrap_socket(server.socket, server_side=True)
        scheme = "https"
    else:
        scheme = "http"
    print(f"RPG → {scheme}://localhost:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
