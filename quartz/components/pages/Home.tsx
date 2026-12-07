import { Root } from "hast"
import { ComponentChildren } from "preact"
import { toString } from "hast-util-to-string"
import { QuartzComponent, QuartzComponentConstructor } from "../types"
import { htmlToJsx } from "../../util/jsx"
import { homeSections } from "../../util/homeSections"
import style from "../styles/home.scss"
// @ts-ignore
import script from "../scripts/home.inline"

export default (() => {
  const Home: QuartzComponent = ({ fileData, tree }) => {
    const root = tree as Root
    const sections = homeSections(root)
    const settings = fileData.frontmatter?.home as { cards?: Record<string, string> } | undefined
    const renderNodes = (nodes: Root["children"]) =>
      htmlToJsx(fileData.filePath!, { type: "root", children: nodes } as Root) as ComponentChildren
    const start = root.children.findIndex(
      (node) => node.type === "element" && node.tagName === "h2",
    )
    return (
      <article class="popover-hint home-panels">
        <div class="home-panel-intro">
          {renderNodes(start < 0 ? root.children : root.children.slice(0, start))}
        </div>
        <div class="home-panel-grid">
          {sections.map((section) => {
            const category =
              section.links.length > 0 && !/关于|路线|约定|标签|分类索引/.test(section.title)
            if (!category && !section.nodes.some((node) => toString(node).trim()))
              return (
                <h2 class="home-section-heading" id={section.id}>
                  {section.title}
                </h2>
              )
            if (!category)
              return (
                <section class="home-panel home-panel-wide" aria-labelledby={section.id}>
                  <h2 id={section.id}>{section.title}</h2>
                  {renderNodes(section.nodes)}
                </section>
              )
            const paragraph = section.nodes.find(
              (node) => node.type === "element" && node.tagName === "p",
            )
            const description =
              settings?.cards?.[section.title] ?? (paragraph ? toString(paragraph) : undefined)
            // Reuse resolved anchors, including aliases and data attributes. Category
            // entry opens the original complete list instead of inventing folder URLs.
            return (
              <section class="home-panel" aria-labelledby={section.id}>
                <div class="home-panel-heading">
                  <h2 id={section.id}>{section.title}</h2>
                  <a
                    href={`#${section.id}-entries`}
                    class="home-category-arrow"
                    aria-label={`进入${section.title}`}
                  >
                    ↗
                  </a>
                </div>
                {description && <p class="home-panel-description">{description}</p>}
                <div class="home-panel-links">
                  {section.links.slice(0, 3).map((link) => renderNodes([link.node]))}
                </div>
                <details class="home-panel-details" id={`${section.id}-entries`}>
                  <summary>全部条目</summary>
                  <div>{renderNodes(section.nodes)}</div>
                </details>
              </section>
            )
          })}
        </div>
      </article>
    )
  }
  Home.css = style
  Home.afterDOMLoaded = script
  return Home
}) satisfies QuartzComponentConstructor
