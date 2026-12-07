// Adapted from MuvosL/maple at 373a1be9763fbf334188dc12acd1d400128ffe97.
// Two cubic Beziers per corner: curvature starts at zero at the straight edge
// and joins smoothly at 45 degrees. Keep the same physical radius when resized.
export function squirclePath(width: number, height: number, radius = 36): string {
  const w = Math.max(0, width)
  const h = Math.max(0, height)
  const r = Math.max(0, Math.min(radius, w / 2, h / 2))
  const n = (value: number) => Number(value.toFixed(3))
  return [
    `M ${n(r)} 0 H ${n(w - r)}`,
    `C ${n(w - r * 0.5)} 0 ${n(w - r * 0.3)} 0 ${n(w - r * 0.15)} ${n(r * 0.15)}`,
    `C ${n(w)} ${n(r * 0.3)} ${n(w)} ${n(r * 0.5)} ${n(w)} ${n(r)}`,
    `V ${n(h - r)}`,
    `C ${n(w)} ${n(h - r * 0.5)} ${n(w)} ${n(h - r * 0.3)} ${n(w - r * 0.15)} ${n(h - r * 0.15)}`,
    `C ${n(w - r * 0.3)} ${n(h)} ${n(w - r * 0.5)} ${n(h)} ${n(w - r)} ${n(h)}`,
    `H ${n(r)}`,
    `C ${n(r * 0.5)} ${n(h)} ${n(r * 0.3)} ${n(h)} ${n(r * 0.15)} ${n(h - r * 0.15)}`,
    `C 0 ${n(h - r * 0.3)} 0 ${n(h - r * 0.5)} 0 ${n(h - r)}`,
    `V ${n(r)}`,
    `C 0 ${n(r * 0.5)} 0 ${n(r * 0.3)} ${n(r * 0.15)} ${n(r * 0.15)}`,
    `C ${n(r * 0.3)} 0 ${n(r * 0.5)} 0 ${n(r)} 0 Z`,
  ].join(" ")
}
