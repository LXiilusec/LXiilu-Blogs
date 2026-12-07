import { execFileSync } from "node:child_process"
import path from "node:path"
import matter from "gray-matter"
import * as yaml from "js-yaml"
import { minimatch } from "minimatch"
import { diffArrays } from "diff"
import { ActivityData, beijingDay } from "./activity"

export function changedCharacters(before: string, after: string) {
  let added = 0
  let removed = 0
  // Arrays preserve Unicode code points, including supplementary-plane emoji.
  for (const part of diffArrays(Array.from(before), Array.from(after))) {
    if (!part.added && !part.removed) continue
    const count = part.value.filter((character) => !/\s/u.test(character)).length
    if (part.added) added += count
    if (part.removed) removed += count
  }
  return { added, removed, total: added + removed }
}

export interface HistoryOptions {
  cwd: string
  directory: string
  remote: string
  branch: string
  ignorePatterns: string[]
  environment?: NodeJS.ProcessEnv
  now?: Date
  publish: (relativePath: string, source: string) => boolean
  warn?: (message: string) => void
}

export function collectActivity(options: HistoryOptions): ActivityData {
  const today = beijingDay(options.now ?? new Date())
  const empty = (reason: string): ActivityData => {
    options.warn?.(`[耕耘] 无可用发布历史：${reason}。未使用本地提交或文件时间替代。`)
    return { firstYear: Number(today.slice(0, 4)), today, days: {}, unavailable: reason }
  }
  const git = (...args: string[]) =>
    execFileSync("git", args, {
      cwd: options.cwd,
      encoding: "utf8",
      maxBuffer: 128 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    })
  try {
    if (git("rev-parse", "--is-shallow-repository").trim() === "true")
      return empty("Git 历史不完整，请使用 fetch-depth: 0")
    const env = options.environment ?? process.env
    const ref =
      env.GITHUB_ACTIONS === "true"
        ? env.GITHUB_SHA
        : `refs/remotes/${options.remote}/${options.branch}`
    if (!ref) return empty("GitHub Actions 未提供 GITHUB_SHA")
    const revision = git("rev-parse", "--verify", `${ref}^{commit}`).trim()
    const root = git("rev-parse", "--show-toplevel").trim()
    const directory = path
      .relative(root, path.resolve(options.cwd, options.directory))
      .split(path.sep)
      .join("/")
    if (directory.startsWith("../") || path.isAbsolute(directory))
      return empty("笔记目录不在 Git 仓库内")
    const prefix = directory ? directory + "/" : ""
    const blob = (commit: string, file: string) => git("show", `${commit}:${file}`)
    // The manifest is read from the chosen publishing revision, never the worktree.
    const files = git("ls-tree", "-r", "--name-only", "-z", revision, "--", directory || ".")
      .split("\0")
      .filter((file) => file.startsWith(prefix) && /\.md$/i.test(file))
      .filter((file) => {
        const relative = file.slice(prefix.length)
        const ignored = options.ignorePatterns.some(
          (pattern) =>
            minimatch(relative, pattern, { dot: true }) ||
            minimatch(relative, `${pattern}/**`, { dot: true }) ||
            relative
              .split("/")
              .slice(0, -1)
              .some((segment) => minimatch(segment, pattern, { dot: true })),
        )
        return (
          !ignored &&
          !relative.split("/").some((segment) => segment.startsWith(".")) &&
          options.publish(relative, blob(revision, file))
        )
      })
    const allowed = new Set(files)
    const commits = git("log", "--reverse", "--topo-order", "--format=%H %ct %P", revision)
      .trim()
      .split("\n")
    let firstYear = Number(today.slice(0, 4))
    const days: Record<string, number> = {}
    for (const row of commits) {
      const [commit, timestamp, ...parents] = row.trim().split(" ")
      const day = beijingDay(new Date(Number(timestamp) * 1000))
      firstYear = Math.min(firstYear, Number(day.slice(0, 4)))
      // Non-merge commits are counted once throughout the reachable DAG. A merge's
      // combined diff counts only resolution changes, avoiding replaying its branch.
      const args = [
        "diff-tree",
        "--root",
        "--no-commit-id",
        "--name-only",
        "-r",
        "-z",
        "--no-renames",
      ]
      const changed = git(
        ...args,
        ...(parents.length > 1 ? ["--cc"] : []),
        commit,
        "--",
        directory || ".",
      )
        .split("\0")
        .filter((file) => allowed.has(file))
      for (const file of changed) {
        const read = (ref: string) => {
          try {
            return blob(ref, file)
          } catch {
            return ""
          }
        }
        const before = parents.length ? read(parents[0]) : ""
        const after = read(commit)
        const count = changedCharacters(before, after).total
        days[day] = (days[day] ?? 0) + count
      }
    }
    return { firstYear, today, days, revision }
  } catch (error) {
    return empty(error instanceof Error ? error.message.split("\n")[0] : "无法读取远程发布提交")
  }
}

export function activityFrontmatter(source: string) {
  return matter(source, {
    engines: { yaml: (text) => yaml.load(text, { schema: yaml.JSON_SCHEMA }) as object },
  }).data
}
