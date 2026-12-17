"""本机需 Node、前端依赖及 Python Playwright Chromium，运行 python frontend/benchmarks/battle-render.py。
可用 CHROMIUM_PATH 指定本机可执行文件。不会连接已打开的浏览器或业务服务。
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from json import loads
from os import environ
from pathlib import Path
from statistics import median
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright


class StaticHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def build(folder):
    run(["node", "--input-type=module", "-e", r"""
        import {build} from 'vite'
        import vue from '@vitejs/plugin-vue'
        await build({
            configFile: false, publicDir: false, logLevel: 'error',
            cacheDir: process.argv[1] + '/cache',
            plugins: [vue(), {
                name: '模拟战斗连接',
                transform(code, id) {
                    if (id.endsWith('/pages/publicPageState.js')) return code + '\nexport {websocketReady}'
                },
            }],
            build: {outDir: process.argv[1], manifest: true, rolldownOptions: {
                input: 'benchmarks/battle-render.mjs', output: {entryFileNames: 'sample.js'},
            }},
        })
    """, str(folder)], cwd=Path(__file__).resolve().parents[1], check=True)
    manifest = loads((folder / '.vite/manifest.json').read_text())
    styles = ''.join(f'<link rel="stylesheet" href="/{p}">' for p in manifest['benchmarks/battle-render.mjs']['css'])
    assert styles, "未构建战斗页样式"
    (folder / 'index.html').write_text(f'<!doctype html>{styles}<div id="app"></div><script type="module" src="/sample.js"></script>')


def show_samples(name, values):
    print(name, "中位数", round(median(values), 2), "各轮", [round(v, 2) for v in values])


def measure(p, origin):
    browser = p.chromium.launch(headless=True, executable_path=environ.get("CHROMIUM_PATH"),
                                args=["--disable-background-networking", "--disable-component-update",
                                      "--disable-sync", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"])
    print("Chromium", browser.version)
    context = browser.new_context(service_workers="block", viewport={"width": 1360, "height": 850})
    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/")
                  and not route.request.url.startswith(origin + "/api/") else route.abort())
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(origin)
    assert not errors, errors
    page.evaluate("checkGrid()")
    for name in ["combo", "hp", "damage"]:
        page.evaluate("name => runSample(name, 100)", name)
        values = [page.evaluate("name => runSample(name, 300)", name) for _ in range(7)]
        show_samples(name + " 微秒/次", values)
    session = context.new_cdp_session(page)
    session.send("Performance.enable")

    def layouts():
        return next(m["value"] for m in session.send("Performance.getMetrics")["metrics"] if m["name"] == "LayoutCount")

    page.evaluate("playSparks()")
    samples = []
    for _ in range(5):
        before = layouts()
        page.evaluate("playSparks()")
        samples.append(layouts() - before)
    show_samples("单次弱点火花 36 帧布局次数", samples)
    page.evaluate("checkUnmount()")
    assert not errors, errors
    browser.close()


if __name__ == "__main__":
    with TemporaryDirectory(prefix="long-render-") as tmp:
        build(Path(tmp))
        with ThreadingHTTPServer(("127.0.0.1", 0), partial(StaticHandler, directory=tmp)) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            try:
                with sync_playwright() as pw:
                    measure(pw, f"http://127.0.0.1:{server.server_port}")
            finally:
                server.shutdown()
