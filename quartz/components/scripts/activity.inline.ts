import { adjacentYear } from "../../util/activity"

document.addEventListener("nav", () => {
  const activity = document.querySelector<HTMLElement>(".home-activity")
  if (!activity) return
  const controller = new AbortController()
  const options = { signal: controller.signal }
  const select = activity.querySelector<HTMLSelectElement>("select")
  const calendars = [...activity.querySelectorAll<HTMLElement>(".activity-calendar")]
  const years = calendars.map((panel) => Number(panel.dataset.year))
  const tooltip = activity.querySelector<HTMLElement>(".activity-tooltip")!
  const hide = () => {
    tooltip.hidden = true
  }
  const update = () => {
    const year = Number(select?.value ?? years[0])
    for (const panel of calendars) panel.hidden = Number(panel.dataset.year) !== year
    for (const button of activity.querySelectorAll<HTMLButtonElement>("[data-year-step]")) {
      button.disabled = adjacentYear(years, year, Number(button.dataset.yearStep)) === year
    }
    hide()
  }
  select?.addEventListener("change", update, options)
  activity.addEventListener(
    "click",
    (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>("[data-year-step]")
      if (select && button) {
        select.value = String(
          adjacentYear(years, Number(select.value), Number(button.dataset.yearStep)),
        )
        update()
      }
    },
    options,
  )
  const show = (event: Event) => {
    const day = (event.target as Element).closest<HTMLElement>(".activity-day")
    if (!day) {
      hide()
      return
    }
    tooltip.textContent = day.dataset.tooltip!
    tooltip.hidden = false
    const bounds = day.getBoundingClientRect()
    tooltip.style.left = `${Math.max(8, Math.min(window.innerWidth - tooltip.offsetWidth - 8, bounds.left))}px`
    tooltip.style.top = `${bounds.top - tooltip.offsetHeight - 8 < 0 ? bounds.bottom + 8 : bounds.top - tooltip.offsetHeight - 8}px`
  }
  activity.addEventListener("pointerover", show, options)
  activity.addEventListener("focusin", show, options)
  activity.addEventListener("pointerdown", show, options)
  activity.addEventListener("pointerleave", hide, options)
  activity.addEventListener("focusout", hide, options)
  activity.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") hide()
    },
    options,
  )
  window.addEventListener("scroll", hide, { ...options, capture: true, passive: true })
  window.addEventListener("resize", hide, options)
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!activity.contains(event.target as Node)) hide()
    },
    options,
  )
  update()
  window.addCleanup(() => {
    controller.abort()
    hide()
  })
})
