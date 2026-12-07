// Viewport math adapted from MuvosL/maple, commit 373a1be.
export interface GraphBounds {
  left: number
  top: number
  width: number
  height: number
}
export interface GraphTransform {
  x: number
  y: number
  k: number
}
export const initialGraphTransform = (width: number, height: number, k = 3): GraphTransform => ({
  x: (width / 2) * (1 - k),
  y: (height / 2) * (1 - k),
  k,
})
export function viewportGraphPoint(
  clientX: number,
  clientY: number,
  bounds: GraphBounds,
  transform: GraphTransform,
) {
  return {
    x: (clientX - bounds.left - transform.x) / transform.k - bounds.width / 2,
    y: (clientY - bounds.top - transform.y) / transform.k - bounds.height / 2,
  }
}
