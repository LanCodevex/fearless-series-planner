"""Starts the web page: in PyCharm, right-click this file → Run. To stop: the red square, or Ctrl+C."""
import socket
import threading
import webbrowser

import uvicorn

from app.build_cache import load_cache

PORT = 8000
URL = f"http://127.0.0.1:{PORT}"

if __name__ == "__main__":
    with socket.socket() as s:
        if s.connect_ex(("127.0.0.1", PORT)) == 0:
            raise SystemExit(f"Port {PORT} is in use. If this app is already running, open {URL}")
    load_cache()  # the first run reads the match files, later runs use the cache
    print(f"Open {URL}  (press Ctrl+C to stop)", flush=True)
    threading.Timer(1.5, webbrowser.open, [URL]).start()
    uvicorn.run("app.main:app", host="127.0.0.1", port=PORT, log_level="warning")
