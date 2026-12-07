// Run after a Quartz build. Browser requests are fulfilled from public/ in
// memory; this starts no HTTP server. Install Playwright separately or provide
// QUARTZ_PLAYWRIGHT_MODULE with its absolute entry point.
import assert from "node:assert/strict"
import fs from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { build } from "esbuild"
const modulePath = process.env.QUARTZ_PLAYWRIGHT_MODULE
const { chromium } = await import(modulePath ? pathToFileURL(modulePath).href : "playwright")
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
})
const root = path.resolve("public")
const failures = []
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  page.on("pageerror", (error) => failures.push(error.message))
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url())
    if (url.hostname !== "quartz.test") return route.abort()
    let relative = decodeURIComponent(url.pathname).replace(/^\/LXiilu-Blogs\/?/, "")
    if (!relative || relative.endsWith("/")) relative += "index.html"
    if (!path.extname(relative)) relative += ".html"
    const file = path.resolve(root, relative)
    if (!file.startsWith(root + path.sep)) return route.abort()
    try {
      const body = await fs.readFile(file)
      const contentType =
        {
          ".html": "text/html",
          ".js": "application/javascript",
          ".css": "text/css",
          ".json": "application/json",
          ".svg": "image/svg+xml",
          ".woff2": "font/woff2",
        }[path.extname(file)] ?? "application/octet-stream"
      return route.fulfill({ status: 200, body, contentType })
    } catch {
      return route.fulfill({ status: 404, body: "missing fixture: " + relative })
    }
  })
  await page.goto("https://quartz.test/LXiilu-Blogs/")
  await page.waitForSelector(".home-constellation-canvas")
  assert.equal(await page.locator(".home-constellation-canvas").count(), 1)
  assert.equal(await page.locator(".home-panel-details").count(), 4)
  assert.equal(await page.locator(".home-panel-links a.internal").count(), 8)
  const expected = JSON.parse(
    await fs.readFile(path.join(root, "static/contentIndex.json"), "utf8"),
  )
  const originalLinks = (await fs.readFile("content/index.md", "utf8")).match(/\[\[/g).length
  assert.ok((await page.locator(".home-panels a.internal").count()) >= originalLinks)
  const size = await page.locator(".home-constellation-canvas").evaluate((canvas) => ({
    w: canvas.width,
    h: canvas.height,
    vw: innerWidth * devicePixelRatio,
    vh: innerHeight * devicePixelRatio,
    pointer: getComputedStyle(canvas).pointerEvents,
  }))
  assert.deepEqual(size, { w: size.vw, h: size.vh, vw: size.vw, vh: size.vh, pointer: "none" })
  await page.locator(".home-category-arrow").first().click()
  assert.equal(await page.locator(".home-panel-details").first().getAttribute("open"), "")
  const firstDay = page.locator(".activity-calendar:not([hidden]) .activity-day").first()
  await firstDay.focus()
  assert.equal(await page.locator(".activity-tooltip").isVisible(), true)
  const controls = page.locator(".activity-year-controls")
  if (await controls.locator("select").count()) {
    const years = await controls
      .locator("option")
      .evaluateAll((nodes) => nodes.map((node) => node.value))
    await controls.locator("select").selectOption(years[0])
    assert.equal(await controls.locator('[data-year-step="-1"]').isDisabled(), true)
    await controls.locator("select").selectOption(years.at(-1))
    assert.equal(await controls.locator('[data-year-step="1"]').isDisabled(), true)
  } else assert.equal(await controls.locator("button").count(), 0)
  const canvas = await page.locator(".home-constellation-canvas").elementHandle()
  await page.locator(".darkmode").first().click()
  assert.equal(
    await canvas.evaluate((node) => node === document.querySelector(".home-constellation-canvas")),
    true,
  )
  await page.screenshot({ path: path.join(root, "home-desktop.png"), fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.reload()
  await page.waitForSelector(".home-constellation-canvas")
  await page.evaluate(() => window.scrollTo(0, 0))
  assert.equal(
    await page
      .locator(".home-panel-grid")
      .evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(" ").length),
    1,
  )
  assert.ok(
    await page.locator(".activity-scroll").evaluate((node) => node.scrollWidth > node.clientWidth),
  )
  await page.screenshot({ path: path.join(root, "home-mobile.png"), fullPage: true })
  await page.setViewportSize({ width: 1440, height: 1000 })
  for (let i = 0; i < 3; i++) {
    await page.locator(".home-panel-links a.internal").first().click()
    await page.waitForSelector(".graph-container canvas")
    assert.equal(await page.locator(".home-constellation-canvas").count(), 0)
    assert.equal(await page.locator(".global-graph-icon").count(), 1)
    assert.equal(await page.locator(".home-panel-grid").count(), 0)
    await page.locator(".global-graph-icon").click()
    await page.waitForSelector(".global-graph-container canvas")
    await page.keyboard.press("Escape")
    await page.locator(".page-title a").click()
    await page.waitForSelector(".home-constellation-canvas")
    assert.equal(await page.locator(".home-constellation-canvas").count(), 1)
  }
  console.log(
    "PASS: built homepage, full content links, cards, compact calendar, tooltips, mobile, article/global graph and repeated SPA cleanup",
  )

  // Inspect the actual graph controller in a test-only bundle. No debug global
  // is included in the production site.
  const result = await build({
    stdin: {
      contents:
        'import { mountHomeGraph } from "./quartz/components/scripts/homeGraph"; import { zoomIdentity } from "d3"; window.mountGraph = mountHomeGraph; window.identity = zoomIdentity;',
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
  })
  const isolated = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await isolated.setContent(
    '<style>:root{--secondary:#284b63;--tertiary:#84a59d;--lightgray:#ddd;--dark:#222;--bodyFont:sans-serif}#area{position:absolute;left:1100px;top:150px;width:260px;height:400px}.home-constellation-canvas{position:fixed;inset:0;pointer-events:none}</style><div id="area"></div><a id="outside" href="#linked">正文链接</a>',
  )
  await isolated.addScriptTag({ content: result.outputFiles[0].text })
  await isolated.evaluate((data) => {
    window.labels = []
    const original = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      window.labels.push(args[0])
      return original.apply(this, args)
    }
    window.graph = window.mountGraph(document.getElementById("area"), data)
  }, expected)
  await isolated.waitForTimeout(5500)
  const initial = await isolated.evaluate(() => window.graph.snapshot())
  assert.equal(initial.transform.k, 3)
  assert.equal(initial.d3.k, 3)
  assert.equal(await isolated.evaluate(() => window.labels.length), 0)
  const node = initial.nodes[0]
  await isolated.evaluate(
    (node) =>
      window.graph.setTransform(
        window.identity.translate(-260 - node.x * 3, -400 - node.y * 3).scale(3),
      ),
    node,
  )
  const px = 1230,
    py = 350
  {
    await isolated.mouse.move(px, py)
    await isolated.waitForTimeout(50)
    assert.ok((await isolated.evaluate(() => window.labels.length)) > 0)
    const before = isolated.url()
    await isolated.mouse.click(px, py)
    assert.equal(isolated.url(), before)
  }
  await isolated.mouse.move(px, py)
  await isolated.mouse.down()
  await isolated.mouse.move(px + 30, py + 15, { steps: 4 })
  await isolated.mouse.up()
  const dragged = await isolated.evaluate(() => window.graph.snapshot())
  assert.ok(Math.abs(dragged.nodes[0].x - node.x) > 5)
  await isolated.mouse.move(1200, 500)
  const beforeWheel = await isolated.evaluate(() => window.graph.snapshot())
  await isolated.mouse.wheel(0, -10)
  await isolated.waitForTimeout(250)
  const afterWheel = await isolated.evaluate(() => window.graph.snapshot())
  assert.ok(afterWheel.transform.k > beforeWheel.transform.k && afterWheel.transform.k < 3.5)
  await isolated.evaluate(() =>
    window.graph.setTransform(window.identity.translate(-210, -100).scale(5)),
  )
  const theme = await isolated.evaluate(() => {
    const before = window.graph.snapshot()
    document.documentElement.style.setProperty("--secondary", "#7b97aa")
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: "dark" } }))
    return { before, after: window.graph.snapshot() }
  })
  assert.deepEqual(theme.after, theme.before)
  await isolated.mouse.move(20, 20)
  await isolated.evaluate(() => {
    window.labels = []
  })
  await isolated.waitForTimeout(100)
  assert.equal(await isolated.evaluate(() => window.labels.length), 0)
  const stopped = await isolated.evaluate(() => {
    window.graph.dispose()
    window.graph.dispose()
    return window.graph.snapshot()
  })
  assert.equal(await isolated.locator("canvas").count(), 0)
  await isolated.waitForTimeout(150)
  assert.deepEqual(await isolated.evaluate(() => window.graph.snapshot()), stopped)
  await isolated.locator("#outside").click()
  assert.ok(isolated.url().endsWith("#linked"))
  const calendar = await browser.newPage()
  await calendar.setContent(
    '<section class="home-activity"><div class="activity-year-controls"><button data-year-step="-1">prev</button><select><option>2024</option><option>2025</option><option selected>2026</option></select><button data-year-step="1">next</button></div><div class="activity-calendar" data-year="2024" hidden></div><div class="activity-calendar" data-year="2025" hidden></div><div class="activity-calendar" data-year="2026"><button class="activity-day" data-tooltip="2026-01-01 · 42 字"></button></div><div class="activity-tooltip" hidden></div></section>',
  )
  const calendarBundle = await build({
    entryPoints: ["quartz/components/scripts/activity.inline.ts"],
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
  })
  await calendar.evaluate(() => {
    window.cleanups = []
    window.addCleanup = (fn) => window.cleanups.push(fn)
  })
  await calendar.addScriptTag({ content: calendarBundle.outputFiles[0].text })
  await calendar.evaluate(() => document.dispatchEvent(new CustomEvent("nav")))
  await calendar.locator('[data-year-step="-1"]').click()
  assert.equal(await calendar.locator("select").inputValue(), "2025")
  await calendar.locator("select").selectOption("2024")
  assert.equal(await calendar.locator('[data-year-step="-1"]').isDisabled(), true)
  assert.equal(
    await calendar.locator('.activity-calendar[data-year="2024"]').getAttribute("hidden"),
    null,
  )
  await calendar.locator("select").selectOption("2026")
  assert.equal(await calendar.locator('[data-year-step="1"]').isDisabled(), true)
  await calendar.locator(".activity-day").dispatchEvent("pointerdown")
  assert.equal(await calendar.locator(".activity-tooltip").textContent(), "2026-01-01 · 42 字")
  await calendar.evaluate(() => window.cleanups.forEach((fn) => fn()))
  await calendar.locator("select").selectOption("2024")
  assert.equal(await calendar.locator('[data-year-step="1"]').isDisabled(), true)
  assert.equal(await calendar.locator(".activity-tooltip").getAttribute("hidden"), "")
  console.log(
    "PASS: multi-year dropdown, arrows and boundaries, touch tooltip and removed event handlers",
  )
  assert.deepEqual(failures, [])
  console.log(
    "PASS: D3 initial zoom, first wheel continuity, hover-only labels, disabled navigation, theme state invariance, transparent hit handling and disposed simulation",
  )
} finally {
  await browser.close()
}
