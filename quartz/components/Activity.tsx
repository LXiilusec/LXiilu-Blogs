import { QuartzComponent, QuartzComponentConstructor } from "./types"
import {
  ActivityData,
  activityYears,
  calendarDays,
  activityLevel,
  beijingDay,
} from "../util/activity"
import style from "./styles/activity.scss"
// @ts-ignore
import script from "./scripts/activity.inline"

const Activity: QuartzComponent = ({ fileData }) => {
  const today = beijingDay(new Date())
  const data: ActivityData = fileData.homeActivity ?? {
    firstYear: Number(today.slice(0, 4)),
    today,
    days: {},
  }
  if (data.unavailable)
    return (
      <section class="home-activity" aria-label="耕耘">
        <div class="activity-heading">
          <h2>耕耘</h2>
          <span>{data.today.slice(0, 4)}</span>
        </div>
        <p>暂无可用的发布历史</p>
      </section>
    )
  const years = activityYears(data.firstYear, data.today)
  const current = years.at(-1)!
  return (
    <section class="home-activity" aria-label="耕耘">
      <div class="activity-heading">
        <h2>耕耘</h2>
        <div class="activity-year-controls">
          {years.length > 1 ? (
            <>
              <button type="button" data-year-step="-1" aria-label="上一年">
                ‹
              </button>
              <select aria-label="选择年份" value={current}>
                {years.map((year) => (
                  <option value={year}>{year}</option>
                ))}
              </select>
              <button type="button" data-year-step="1" aria-label="下一年" disabled>
                ›
              </button>
            </>
          ) : (
            <span>{current}</span>
          )}
        </div>
      </div>
      <div class="activity-scroll">
        {years.map((year) => (
          <div class="activity-calendar" data-year={year} hidden={year !== current}>
            {calendarDays(year, data.today, data.days).map((day) => (
              <button
                type="button"
                class={`activity-day${day.future ? " future" : ""}`}
                data-level={activityLevel(day.count)}
                style={{ gridColumn: day.week + 1, gridRow: day.weekday + 1 }}
                aria-label={`${day.day}：${day.count} 字`}
                data-tooltip={`${day.day} · ${day.count} 字`}
              />
            ))}
          </div>
        ))}
      </div>
      <div class="activity-tooltip" role="tooltip" hidden />
    </section>
  )
}
Activity.css = style
Activity.afterDOMLoaded = script
export default (() => Activity) satisfies QuartzComponentConstructor
