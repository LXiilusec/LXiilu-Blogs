import {
  drag,
  dragEnable,
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  select,
  zoom,
  zoomIdentity,
  zoomTransform,
} from "d3"
import type { SimulationNodeDatum, SimulationLinkDatum, ZoomTransform } from "d3"
import type { ContentDetails } from "../../plugins/emitters/contentIndex"
import { simplifySlug, FullSlug } from "../../util/path"
import { initialGraphTransform, viewportGraphPoint } from "../../util/graphViewport"

interface GraphNode extends SimulationNodeDatum {
  id: string
  text: string
  radius: number
}
interface GraphLink extends SimulationLinkDatum<GraphNode> {
  source: GraphNode
  target: GraphNode
}

export function mountHomeGraph(area: HTMLElement, data: Record<string, ContentDetails>) {
  const canvas = document.createElement("canvas")
  canvas.className = "home-constellation-canvas"
  canvas.setAttribute("aria-hidden", "true")
  document.body.append(canvas)
  const ctx = canvas.getContext("2d")!
  const index = new Map(
    Object.entries(data).map(([key, details]) => [simplifySlug(key as FullSlug), details]),
  )
  const nodes: GraphNode[] = [...index].map(([id, details]) => ({
    id,
    text: details.title,
    radius: 2,
  }))
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const links: GraphLink[] = []
  for (const [id, details] of index)
    for (const target of details.links ?? []) {
      const sourceNode = byId.get(id),
        targetNode = byId.get(target)
      if (sourceNode && targetNode) links.push({ source: sourceNode, target: targetNode })
    }
  for (const node of nodes)
    node.radius =
      2 + Math.sqrt(links.filter((link) => link.source === node || link.target === node).length)
  let disposed = false,
    frame = 0,
    hovered: GraphNode | undefined,
    dragging = false,
    zooming = false
  let colors = { node: "", active: "", edge: "", text: "", font: "" }
  const bounds = () => area.getBoundingClientRect()
  const start = initialGraphTransform(bounds().width, bounds().height)
  let transform = zoomIdentity.translate(start.x, start.y).scale(start.k)
  const readColors = () => {
    const style = getComputedStyle(document.documentElement)
    colors = {
      node: style.getPropertyValue("--secondary").trim(),
      active: style.getPropertyValue("--tertiary").trim(),
      edge: style.getPropertyValue("--lightgray").trim(),
      text: style.getPropertyValue("--dark").trim(),
      font: style.getPropertyValue("--bodyFont").trim(),
    }
  }
  function draw() {
    frame = 0
    if (disposed) return
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    const rect = bounds()
    ctx.translate(
      rect.left + transform.x + (transform.k * rect.width) / 2,
      rect.top + transform.y + (transform.k * rect.height) / 2,
    )
    ctx.scale(transform.k, transform.k)
    for (const link of links) {
      const active = link.source === hovered || link.target === hovered
      ctx.globalAlpha = hovered && !active ? 0.2 : 0.7
      ctx.strokeStyle = active ? colors.active : colors.edge
      ctx.lineWidth = 1 / transform.k
      ctx.beginPath()
      ctx.moveTo(link.source.x ?? 0, link.source.y ?? 0)
      ctx.lineTo(link.target.x ?? 0, link.target.y ?? 0)
      ctx.stroke()
    }
    for (const node of nodes) {
      const active =
        node === hovered ||
        links.some(
          (link) =>
            (link.source === hovered && link.target === node) ||
            (link.target === hovered && link.source === node),
        )
      ctx.globalAlpha = hovered && !active ? 0.25 : 0.85
      ctx.fillStyle = node === hovered ? colors.active : colors.node
      ctx.beginPath()
      ctx.arc(node.x ?? 0, node.y ?? 0, node.radius, 0, Math.PI * 2)
      ctx.fill()
    }
    // Only the hovered node has a label, at every zoom level.
    if (hovered) {
      ctx.globalAlpha = 1
      ctx.fillStyle = colors.text
      ctx.font = `${12 / transform.k}px ${colors.font}`
      ctx.textAlign = "center"
      ctx.fillText(
        hovered.text,
        hovered.x ?? 0,
        (hovered.y ?? 0) - hovered.radius - 4 / transform.k,
      )
    }
    ctx.globalAlpha = 1
  }
  const redraw = () => {
    if (!disposed && !frame) frame = requestAnimationFrame(draw)
  }
  const simulation = forceSimulation(nodes)
    .force("charge", forceManyBody().strength(-65))
    .force("center", forceCenter().strength(0.25))
    .force("link", forceLink<GraphNode, GraphLink>(links).distance(48))
    .force(
      "collide",
      forceCollide<GraphNode>((node) => node.radius + 1),
    )
    .on("tick", redraw)
  const point = (clientX: number, clientY: number) =>
    viewportGraphPoint(clientX, clientY, bounds(), transform)
  const hit = (clientX: number, clientY: number) => {
    const p = point(clientX, clientY)
    return nodes.find(
      (node) =>
        Math.hypot(p.x - (node.x ?? 0), p.y - (node.y ?? 0)) <= node.radius + 3 / transform.k,
    )
  }
  const selection = select<HTMLElement, unknown>(area)
  const zoomBehavior = zoom<HTMLElement, unknown>()
    .extent((): [[number, number], [number, number]] => [
      [0, 0],
      [bounds().width, bounds().height],
    ])
    .scaleExtent([0.25, 12])
    .filter((event) => {
      if (event.type === "wheel") return true
      const touch = event.touches?.[0]
      return !event.button && !hit(touch?.clientX ?? event.clientX, touch?.clientY ?? event.clientY)
    })
    .on("start", () => {
      zooming = true
    })
    .on("end", () => {
      zooming = false
    })
    .on("zoom", (event) => {
      if (disposed) return
      transform = event.transform
      redraw()
    })
  selection.call(zoomBehavior)
  // Set D3's internal __zoom as well as the render transform before interaction.
  selection.call(zoomBehavior.transform, transform)
  selection.call(
    drag<HTMLElement, unknown, { x: number; y: number; node: GraphNode } | undefined>()
      .container(() => area)
      .subject((event) => {
        const source = event.sourceEvent.touches?.[0] ?? event.sourceEvent
        const node = hit(source.clientX, source.clientY)
        return node ? { x: event.x, y: event.y, node } : undefined
      })
      .on("start", (event) => {
        dragging = true
        hovered = event.subject.node
        simulation.alphaTarget(0.15).restart()
        event.subject.node.fx = event.subject.node.x
        event.subject.node.fy = event.subject.node.y
      })
      .on("drag", (event) => {
        const rect = bounds(),
          p = point(event.x + rect.left, event.y + rect.top)
        event.subject.node.fx = p.x
        event.subject.node.fy = p.y
      })
      .on("end", (event) => {
        dragging = false
        simulation.alphaTarget(0)
        event.subject.node.fx = null
        event.subject.node.fy = null
        redraw()
      }),
  )
  const controller = new AbortController()
  const options = { signal: controller.signal }
  area.addEventListener(
    "pointermove",
    (event) => {
      if (!dragging) {
        hovered = hit(event.clientX, event.clientY)
        redraw()
      }
    },
    options,
  )
  area.addEventListener(
    "pointerleave",
    () => {
      hovered = undefined
      redraw()
    },
    options,
  )
  let lastSize = { width: bounds().width, height: bounds().height }
  const syncSize = () => {
    const rect = bounds()
    const dx = ((rect.width - lastSize.width) * (1 - transform.k)) / 2
    const dy = ((rect.height - lastSize.height) * (1 - transform.k)) / 2
    lastSize = { width: rect.width, height: rect.height }
    if (dx || dy)
      selection.call(
        zoomBehavior.transform,
        zoomIdentity.translate(transform.x + dx, transform.y + dy).scale(transform.k),
      )
    redraw()
  }
  const resize = () => {
    syncSize()
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.round(window.innerWidth * ratio)
    canvas.height = Math.round(window.innerHeight * ratio)
    canvas.style.width = `${window.innerWidth}px`
    canvas.style.height = `${window.innerHeight}px`
    redraw()
  }
  const theme = () => {
    readColors()
    redraw()
  }
  document.addEventListener("themechange", theme)
  window.addEventListener("resize", resize, options)
  window.addEventListener("scroll", redraw, { ...options, capture: true, passive: true })
  const observer = new ResizeObserver(syncSize)
  observer.observe(area)
  readColors()
  resize()
  return {
    // A snapshot also makes invariants testable without exposing globals on the site.
    snapshot: () => ({
      transform: { x: transform.x, y: transform.y, k: transform.k },
      d3: zoomTransform(area),
      nodes: nodes.map(({ id, x, y }) => ({ id, x, y })),
      hovered: hovered?.id,
    }),
    setTransform: (next: ZoomTransform) => selection.call(zoomBehavior.transform, next),
    dispose() {
      if (disposed) return
      disposed = true
      controller.abort()
      observer.disconnect()
      simulation.stop()
      simulation.on("tick", null)
      cancelAnimationFrame(frame)
      selection.on(".zoom", null).on(".drag", null)
      zoomBehavior.on("zoom", null).on("start", null).on("end", null)
      if (dragging) select(window).on(".drag", null)
      if (zooming) select(window).on(".zoom", null)
      if (dragging || zooming) dragEnable(window)
      document.removeEventListener("themechange", theme)
      canvas.remove()
    },
  }
}
