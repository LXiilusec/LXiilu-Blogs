import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { activityFrontmatter, changedCharacters, collectActivity } from "./activityHistory"

test("source character diff counts additions and removals, Chinese, code points and whitespace", () => {
  assert.deepEqual(changedCharacters("甲乙😀", "甲丙😀✨"), { added: 2, removed: 1, total: 3 })
  assert.deepEqual(changedCharacters("你好\n\t 😀", " 你好 😀\r\n"), {
    added: 0,
    removed: 0,
    total: 0,
  })
  assert.deepEqual(changedCharacters("", "---\ntitle: 好\n---\n`代码`😀"), {
    added: 18,
    removed: 0,
    total: 18,
  })
  assert.deepEqual(changedCharacters("😀", ""), { added: 0, removed: 1, total: 1 })
  assert.equal(changedCharacters("一".repeat(4000) + "甲", "一".repeat(4000) + "乙").total, 2)
})

test("publishing revision excludes unpushed commits, local edits, drafts, private and non-Markdown files", () => {
  const cwd = mkdtempSync(path.join(tmpdir(), "quartz-activity-test-"))
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim()
  const write = (file: string, source: string) => {
    mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true })
    writeFileSync(path.join(cwd, file), source)
  }
  const commit = (day: string) => {
    git("add", ".")
    execFileSync(
      "git",
      ["-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-m", day],
      {
        cwd,
        env: { ...process.env, GIT_AUTHOR_DATE: day, GIT_COMMITTER_DATE: day },
        stdio: "pipe",
      },
    )
    return git("rev-parse", "HEAD")
  }
  try {
    git("init", "-b", "main")
    write("config.txt", "not a note")
    commit("2023-06-01T00:00:00Z")
    write("content/note.md", "你好😀")
    write("content/draft.md", "---\ndraft: true\n---\n私密")
    write("content/private/secret.md", "私密")
    write("content/image.png", "图像")
    write("content/gone.md", "已删除的笔记")
    commit("2024-12-31T15:00:00Z")
    write("content/note.md", "你好😀甲")
    commit("2024-12-31T16:01:00Z")
    write("content/note.md", "你好😀乙")
    rmSync(path.join(cwd, "content/gone.md"))
    const deployed = commit("2024-12-31T17:01:00Z")
    git("update-ref", "refs/remotes/origin/main", deployed)
    write("content/note.md", "未推送".repeat(100))
    commit("2026-01-01T00:00:00Z")
    write("content/note.md", "未提交")
    write("content/untracked.md", "未跟踪")
    const options = {
      cwd,
      directory: "content",
      remote: "origin",
      branch: "main",
      ignorePatterns: ["private"],
      environment: {},
      now: new Date("2026-12-07T00:00:00Z"),
      publish: (_file: string, source: string) => activityFrontmatter(source).draft !== true,
    }
    const data = collectActivity(options)
    assert.equal(data.revision, deployed)
    assert.equal(data.firstYear, 2023)
    assert.deepEqual(data.days, { "2024-12-31": 3, "2025-01-01": 3 })
    assert.deepEqual(
      collectActivity({
        ...options,
        environment: { GITHUB_ACTIONS: "true", GITHUB_SHA: deployed },
      }),
      data,
    )
    const warnings: string[] = []
    const unavailable = collectActivity({
      ...options,
      remote: "missing",
      warn: (message) => warnings.push(message),
    })
    assert.ok(unavailable.unavailable)
    assert.deepEqual(unavailable.days, {})
    assert.match(warnings[0], /未使用本地提交/)
    assert.ok(collectActivity({ ...options, environment: { GITHUB_ACTIONS: "true" } }).unavailable)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})
