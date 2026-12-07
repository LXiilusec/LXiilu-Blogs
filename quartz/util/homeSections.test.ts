import { test } from "node:test"
import assert from "node:assert/strict"
import { Root } from "hast"
import { homeSections } from "./homeSections"
import { squirclePath } from "./squircle"

test("sections preserve original entries and resolved link aliases and addresses", () => {
  const tree: Root = {
    type: "root",
    children: [
      {
        type: "element",
        tagName: "h2",
        properties: { id: "web" },
        children: [
          { type: "text", value: "Web 安全" },
          {
            type: "element",
            tagName: "a",
            properties: { href: "#web", role: "anchor" },
            children: [{ type: "text", value: "#" }],
          },
        ],
      },
      {
        type: "element",
        tagName: "p",
        properties: {},
        children: [
          {
            type: "element",
            tagName: "a",
            properties: {
              href: "./安全/upload",
              className: ["internal"],
              "data-slug": "安全/upload",
            },
            children: [{ type: "text", value: "文件上传漏洞" }],
          },
          { type: "text", value: "：原文说明，不能删除。" },
        ],
      },
      {
        type: "element",
        tagName: "h2",
        properties: { id: "route" },
        children: [{ type: "text", value: "连续阅读路线" }],
      },
    ],
  }
  const before = JSON.stringify(tree)
  const sections = homeSections(tree)
  assert.equal(sections[0].title, "Web 安全")
  assert.equal(sections[0].links[0].href, "./安全/upload")
  assert.equal(sections[0].links[0].title, "文件上传漏洞")
  assert.deepEqual(sections[0].links[0].node.properties.className, ["internal"])
  assert.equal(sections[0].nodes[0], tree.children[1])
  assert.equal(sections.length, 2)
  assert.equal(JSON.stringify(tree), before)
})

test("continuous Bezier backgrounds adapt to expanded and narrow cards", () => {
  const small = squirclePath(200, 150, 16),
    expanded = squirclePath(200, 600, 16)
  assert.notEqual(small, expanded)
  assert.equal((small.match(/C /g) ?? []).length, 8)
  assert.doesNotMatch(squirclePath(10, 10, 16), /NaN|Infinity|-/)
})
