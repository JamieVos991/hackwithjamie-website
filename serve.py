"""Lokale server voor het logboek: python serve.py

Stuurt elke keer de nieuwste versie van de bestanden mee (geen cache),
zodat je na een wijziging alleen hoeft te verversen.
"""
import functools
import http.server
import os

PORT = 5173


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    handler = functools.partial(NoCacheHandler, directory=here)
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as server:
        print(f"Logboek draait op http://localhost:{PORT}")
        server.serve_forever()
