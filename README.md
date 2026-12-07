# LXiilu-Blogs

> 一个基于 Quartz v4 的个人数字花园，用于记录学习、实践与复盘。

在线访问：[LXiilusec.github.io/LXiilu-Blogs](https://LXiilusec.github.io/LXiilu-Blogs)

想把这份仓库改成自己的站点并发布，请看 [GUIDE.md](GUIDE.md)。

## 技术栈

- **Quartz v4**：静态站点生成，提供双链、反向链接、图谱、搜索与标签等数字花园能力。
- **Markdown / Obsidian**：笔记以 Obsidian 风格的 Markdown 编写，支持 `[[wikilinks]]` 与 callout。
- **GitHub Actions + GitHub Pages**：推送到 `main` 后自动构建并部署。

## 本地运行

要求：Node.js 22+ 与 npm 10.9+。

```bash
npm install
npx quartz build --serve
```

启动本地预览服务后即可访问；笔记位于 [`content/`](content/)，站点配置位于 [`quartz.config.ts`](quartz.config.ts)，布局配置位于 [`quartz.layout.ts`](quartz.layout.ts)。

## 目录结构

```text
content/          笔记内容
quartz/           主题、组件与插件
quartz.config.ts  站点配置
quartz.layout.ts  页面布局
public/           构建输出（自动生成）
```

## 写作

在 `content/` 下新建 Markdown 文件即可。一篇笔记的最小 frontmatter：

```yaml
---
title: "标题"
date: 2026-01-01
tags: [标签]
---
```

## 致谢

本项目使用 [Quartz](https://github.com/jackyzha0/quartz) 构建。感谢 jackyzha0 与 Quartz 社区提供轻量、开放的数字花园发布能力。

## 首页维护

首页仍在 `content/index.md` 编辑。每个含笔记链接的二级标题会生成分类卡片，正文里的链接别名和地址由 Quartz 正常解析；「关于」「路线」「约定」「标签」等章节通栏展示。卡片的「全部条目」保留该节完整原文，右上角入口会展开该列表。

可在首页 frontmatter 配置简短介绍：

```yaml
home:
  cards:
    分类标题: 分类的简短介绍。
```

「耕耘」按北京时间的 Git **提交时间**累计 Markdown 源文字符增删（Unicode 码点，排除空白，包含代码、标记与 frontmatter），颜色档位固定。每年的日历覆盖 1 月 1 日到 12 月 31 日；未到的日期淡化。

统计只读取发布版本中的笔记清单及其完整 Git 历史，应用站点 ignorePatterns 和发布过滤器。当前已删除的笔记、草稿、私有目录与附件不计入。Actions 使用 `GITHUB_SHA`，本地构建使用最近已知的 `origin/main`，不会将本地未推送提交、未提交修改或未跟踪文件计入热度。远程历史缺失或为浅克隆时会记录原因，不以文件时间补数。部署工作流保留 `fetch-depth: 0`。

首页「星辰大海」读取与文章图谱相同的已发布双链索引。全视口画布位于正文后面，右栏负责操作；初始缩放为 3 倍，名称仅在悬停时显示，点击节点不会跳转。主题切换只重绘颜色。

首页卡片、连续贝塞尔圆角及图谱坐标处理参考 [MuvosL/maple 的指定提交](https://github.com/MuvosL/maple/tree/373a1be9763fbf334188dc12acd1d400128ffe97)，按本项目 Quartz 4.5.2 适配，未移入参考站点的身份和内容。
