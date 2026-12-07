import { mountHomeGraph } from "./homeGraph"

document.addEventListener("nav", async () => {
  const area = document.querySelector<HTMLElement>(".home-graph-interaction")
  if (!area) return
  let cancelled = false
  let graph: ReturnType<typeof mountHomeGraph> | undefined
  window.addCleanup(() => {
    cancelled = true
    graph?.dispose()
  })
  try {
    const data = await fetchData
    if (!cancelled && area.isConnected) graph = mountHomeGraph(area, data)
  } catch (error) {
    if (!cancelled) console.error("[星辰大海] 无法加载笔记网络", error)
  }
})
