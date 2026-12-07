import { QuartzComponent, QuartzComponentConstructor } from "./types"
import style from "./styles/home.scss"
// @ts-ignore
import script from "./scripts/homeGraph.inline"
const HomeGraph: QuartzComponent = () => (
  <section class="home-sidebar-graph" aria-label="星辰大海">
    <h3>星辰大海</h3>
    <div
      class="home-graph-interaction"
      role="img"
      aria-label="全部已发布笔记的双链图谱，可拖动和缩放"
    />
  </section>
)
HomeGraph.css = style
HomeGraph.afterDOMLoaded = script
export default (() => HomeGraph) satisfies QuartzComponentConstructor
