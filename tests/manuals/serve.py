"""Serve a built manual locally for browser tests or a static preview."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from socket import SOMAXCONN


class StaticHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def send_head(self):
        path, sep, query = self.path.partition("?")
        rules = self.server.edition_redirects
        target = rules.get(path)
        if target is None:
            prefix, slash, rest = path[1:].partition("/")
            if slash and (pattern := rules.get(f"/{prefix}/*")):
                target = pattern.replace(":splat", rest.lstrip("/"))
        if target is None:
            return super().send_head()
        self.send_response(301)
        self.send_header("Location", target + sep + query)
        self.send_header("Content-Length", "0")
        self.end_headers()
        return None


class PreviewServer(ThreadingHTTPServer):
    # A manual can request dozens of local scripts, fonts and styles at once.
    request_queue_size = SOMAXCONN


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4178)
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    handler = partial(StaticHandler, directory=args.directory)
    with PreviewServer(("127.0.0.1", args.port), handler) as server:
        # Serve the same exact paths and prefix rules that Cloudflare Pages reads.
        rules = (args.directory / "_redirects").read_text().splitlines()
        server.edition_redirects = {}
        for rule in rules:
            if rule and not rule.startswith("#"):
                source, destination, status = rule.split()
                if status != "301":
                    parser.error(f"unsupported manual redirect: {rule}")
                server.edition_redirects[source] = destination
        server.serve_forever()
