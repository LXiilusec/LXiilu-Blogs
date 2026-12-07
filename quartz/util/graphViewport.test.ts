import { test } from "node:test"
import assert from "node:assert/strict"
import { initialGraphTransform, viewportGraphPoint } from "./graphViewport"

test("threefold initial zoom retains the right-column center and transforms viewport coordinates", () => {
  const bounds = { left: 1000, top: 120, width: 260, height: 400 }
  const transform = initialGraphTransform(bounds.width, bounds.height)
  assert.equal(transform.k, 3)
  assert.deepEqual(viewportGraphPoint(1130, 320, bounds, transform), { x: 0, y: 0 })
  assert.deepEqual(viewportGraphPoint(1160, 380, bounds, transform), { x: 10, y: 20 })
  assert.deepEqual(viewportGraphPoint(1160, 330, { ...bounds, top: 70 }, transform), {
    x: 10,
    y: 20,
  })
})
