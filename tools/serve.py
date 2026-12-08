#!/usr/bin/env python3
"""Aperçu local de dist/ avec les URLs propres (/blog -> blog.html), comme Netlify.
Usage : python3 -I tools/serve.py [port]"""
import http.server, os, sys
DIST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dist")
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=DIST, **k)
    def send_head(self):
        p = self.path.split("?")[0].split("#")[0]
        if p != "/" and not os.path.splitext(p)[1] and os.path.isfile(os.path.join(DIST, p.strip("/") + ".html")):
            self.path = p.rstrip("/") + ".html"
        elif p != "/" and not os.path.exists(os.path.join(DIST, p.lstrip("/"))):
            self.path = "/404.html"
        return super().send_head()
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
