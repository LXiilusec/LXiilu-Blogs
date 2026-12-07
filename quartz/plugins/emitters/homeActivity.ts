import path from "node:path"
import { QuartzEmitterPlugin } from "../types"
import { activityFrontmatter, collectActivity } from "../../util/activityHistory"
import { ActivityData } from "../../util/activity"
import { defaultProcessedContent } from "../vfile"
import { FilePath, slugifyFilePath } from "../../util/path"

export const HomeActivity: QuartzEmitterPlugin<{ remote: string; branch: string }> = (opts) => ({
  name: "HomeActivity",
  async emit(ctx, content) {
    const activity = collectActivity({
      cwd: process.cwd(),
      directory: ctx.argv.directory,
      remote: opts?.remote ?? "origin",
      branch: opts?.branch ?? "main",
      ignorePatterns: ctx.cfg.configuration.ignorePatterns,
      warn: console.warn,
      publish(relativePath, source) {
        const candidate = defaultProcessedContent({
          filePath: path.join(ctx.argv.directory, relativePath) as FilePath,
          relativePath: relativePath as FilePath,
          slug: slugifyFilePath(relativePath as FilePath),
          frontmatter: activityFrontmatter(source) as ReturnType<
            typeof defaultProcessedContent
          >[1]["data"]["frontmatter"],
          text: source,
        })
        return ctx.cfg.plugins.filters.every((filter) => filter.shouldPublish(ctx, candidate))
      },
    })
    for (const [, file] of content)
      if (file.data.slug === "index") file.data.homeActivity = activity
    return []
  },
})

declare module "vfile" {
  interface DataMap {
    homeActivity?: ActivityData
  }
}
