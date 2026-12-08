// Brings project i into view: on the pinned step section it scrolls to that
// step; otherwise it opens the project's row in a Work list.
export function openProject(i: number) {
  const steps = document.querySelector<HTMLElement>("[data-steps]")
  if (steps) {
    const n = Number(steps.dataset.steps) || 1
    const top = steps.getBoundingClientRect().top + window.scrollY
    const span = steps.offsetHeight - window.innerHeight
    const y = top + (n > 1 ? (i / (n - 1)) * span : 0)
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.4 })
    else window.scrollTo({ top: y, behavior: "smooth" })
    return
  }
  const el = document.getElementById(`project-${i}`) as HTMLDetailsElement | null
  if (!el) return
  el.open = true
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -60, duration: 1.2 })
  else el.scrollIntoView({ behavior: "smooth", block: "start" })
}
