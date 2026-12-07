export interface ActivityData {
  firstYear: number
  today: string
  days: Record<string, number>
  revision?: string
  unavailable?: string
}

export function beijingDay(date: Date): string {
  return new Date(date.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export function activityLevel(count: number): number {
  return count === 0 ? 0 : count <= 100 ? 1 : count <= 500 ? 2 : count <= 2000 ? 3 : 4
}

export function activityYears(firstYear: number, today: string): number[] {
  const current = Number(today.slice(0, 4))
  return Array.from(
    { length: Math.max(1, current - firstYear + 1) },
    (_, i) => Math.min(firstYear, current) + i,
  )
}

export function calendarDays(year: number, today: string, counts: Record<string, number>) {
  const start = Date.UTC(year, 0, 1)
  const end = Date.UTC(year + 1, 0, 1)
  return Array.from({ length: (end - start) / 86400000 }, (_, i) => {
    const date = new Date(start + i * 86400000)
    const day = date.toISOString().slice(0, 10)
    return {
      day,
      weekday: date.getUTCDay(),
      week: Math.floor((i + new Date(start).getUTCDay()) / 7),
      count: counts[day] ?? 0,
      future: day > today,
    }
  })
}

export function adjacentYear(years: number[], current: number, direction: number): number {
  return years[Math.max(0, Math.min(years.length - 1, years.indexOf(current) + direction))]
}
