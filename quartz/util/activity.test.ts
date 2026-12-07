import { test } from "node:test"
import assert from "node:assert/strict"
import { beijingDay, calendarDays, activityYears, activityLevel, adjacentYear } from "./activity"

test("calendar includes complete natural years, leap day, gaps and future dates", () => {
  const today = "2026-12-07"
  assert.deepEqual(activityYears(2023, today), [2023, 2024, 2025, 2026])
  const leap = calendarDays(2024, today, {})
  assert.equal(leap.length, 366)
  assert.equal(leap[0].day, "2024-01-01")
  assert.equal(leap.at(-1)!.day, "2024-12-31")
  assert.equal(leap.filter((day) => day.day === "2024-02-29").length, 1)
  const current = calendarDays(2026, today, { "2026-12-07": 101 })
  assert.equal(current.length, 365)
  assert.equal(current.filter((day) => day.future).length, 24)
  assert.equal(current.find((day) => day.day === today)!.future, false)
  assert.equal(current.find((day) => day.day === today)!.count, 101)
  assert.equal(beijingDay(new Date("2025-12-31T16:00:00Z")), "2026-01-01")
  assert.equal(beijingDay(new Date("2025-12-31T15:59:59Z")), "2025-12-31")
})

test("fixed levels and year navigation retain their boundaries", () => {
  assert.deepEqual(
    [0, 1, 100, 101, 500, 501, 2000, 2001].map(activityLevel),
    [0, 1, 1, 2, 2, 3, 3, 4],
  )
  assert.equal(adjacentYear([2024], 2024, 1), 2024)
  assert.equal(adjacentYear([2024, 2025, 2026], 2024, -1), 2024)
  assert.equal(adjacentYear([2024, 2025, 2026], 2025, 1), 2026)
  assert.equal(adjacentYear([2024, 2025, 2026], 2026, 1), 2026)
})
