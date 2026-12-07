import { squirclePath } from "../../util/squircle"

document.addEventListener("nav", () => {
  const home = document.querySelector<HTMLElement>(".home-panels")
  if (!home) return
  const openTarget = () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (target instanceof HTMLDetailsElement && home.contains(target)) target.open = true
  }
  const entryClick = (event: MouseEvent) => {
    const anchor = (event.target as Element).closest<HTMLAnchorElement>(".home-category-arrow")
    const target = anchor?.getAttribute("href")
    if (target) {
      const details = document.getElementById(target.slice(1))
      if (details instanceof HTMLDetailsElement) details.open = true
    }
  }
  home.addEventListener("click", entryClick)
  window.addEventListener("hashchange", openTarget)
  openTarget()
  window.addCleanup(() => {
    home.removeEventListener("click", entryClick)
    window.removeEventListener("hashchange", openTarget)
  })
  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const card = entry.target as HTMLElement
      card.style.setProperty(
        "--home-shape",
        `path('${squirclePath(card.offsetWidth, card.offsetHeight, 16)}')`,
      )
      card.style.setProperty("--home-radius", "0px")
    }
  })
  for (const card of home.querySelectorAll<HTMLElement>(".home-panel")) observer.observe(card)
  window.addCleanup(() => observer.disconnect())
})
