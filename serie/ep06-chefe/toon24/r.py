import sys, threading, http.server, functools, base64, os
from playwright.sync_api import sync_playwright
web, out, frames = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]
os.makedirs(out, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(H,directory=web))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--no-sandbox"])
    pg=b.new_page(viewport={"width":1280,"height":720})
    pg.on("pageerror",lambda e:print("ERR",e))
    pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html")
    pg.wait_for_function("window.ready || window.err",timeout=180000)
    for f in frames:
        d=pg.evaluate("f=>window.renderFrame(f)",f)
        open(f"{out}/f{f:04d}.jpg","wb").write(base64.b64decode(d.split(',')[1])); print("ok",f,flush=True)
    b.close()
srv.shutdown()
