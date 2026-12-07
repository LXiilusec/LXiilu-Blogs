// Adapted from MuvosL/maple at 373a1be9763fbf334188dc12acd1d400128ffe97.
import { Element, Root, RootContent } from "hast"
import { toString } from "hast-util-to-string"

export interface HomeSection {
  title: string
  id: string
  nodes: RootContent[]
  links: { href: string; title: string; node: Element }[]
}

// Work on Quartz's transformed Markdown tree, preserving resolved wikilinks.
export function homeSections(tree: Root): HomeSection[] {
  const sections: HomeSection[] = []
  let current: HomeSection | undefined
  const collect = (node: RootContent) => {
    if (node.type !== "element" || !current) return
    if (node.tagName === "a" && typeof node.properties.href === "string") {
      const href = node.properties.href
      const title = toString(node).trim()
      if (
        title &&
        !href.startsWith("#") &&
        node.properties.role !== "anchor" &&
        !current.links.some((link) => link.href === href)
      ) {
        current.links.push({ href, title, node })
      }
    }
    node.children.forEach((child) => collect(child as RootContent))
  }
  for (const node of tree.children) {
    if (node.type === "element" && node.tagName === "h2") {
      const heading = {
        ...node,
        children: node.children.filter(
          (child) => !(child.type === "element" && child.properties.role === "anchor"),
        ),
      } as Element
      current = {
        title: toString(heading),
        id: String(node.properties.id ?? `section-${sections.length}`),
        nodes: [],
        links: [],
      }
      sections.push(current)
    } else if (current) {
      current.nodes.push(node)
      collect(node)
    }
  }
  return sections
}
