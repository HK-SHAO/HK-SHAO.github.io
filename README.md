# sf-blog

烧风的个人博客与作品站。

## 开发

```bash
vp install
vp run dev
```

## 检查与构建

```bash
vp test
vp run check
vp run build
vp run preview
```

Astro 将站点构建到 `dist/`。GitHub Actions 在 `main` 上检查、构建并发布到 GitHub Pages。Cloudflare Pages 的构建命令填 `pnpm run build`，输出目录填 `dist`。

## 音乐盒入口

音乐盒的落地页是 `/musicbox/`，「机芯与声音」位于 `/musicbox/notes/`。访客点击试玩后，页面才从 `https://musicbox.shao.fun/` 加载 3D 场景。B 站入口始终保留。独立站维护期间，可在 GitHub Actions 仓库变量或 Cloudflare Pages 构建环境中将 `PUBLIC_MUSICBOX_WEB_READY` 设为 `false`，暂时只显示 B 站入口。

## 内容

复制 `src/content/entries/_template.mdx` 开始写作。文章、作品与独立内容页共用一个 MDX 内容集合：普通条目是文章，带 `Work` 标签的条目进入作品路由，带 `Page` 标签的条目由独立页面加载。

```yaml
---
title: 标题
description: 摘要
publishedAt: 2026-09-14
updatedAt: 2026-09-14
tags:
  - Web
visibility: public
---
```

`visibility: public` 出现在列表、RSS 与 sitemap；`unlisted` 可直链、不列出；`excluded` 不编译。frontmatter 还支持 `website`、`source` 与逐篇 `license` 覆盖。日期手写。作品列表按 `updatedAt`（没有则用 `publishedAt`）排序。

## 结构

```text
src/
  components/       通用界面
  content/entries/  文章、作品与独立内容页
  data/             个人资料与经历
  layouts/          页面与文章布局
  pages/            文件路由
  styles/           设计令牌、全局样式与正文排版
  content.config.ts 内容 schema
  site.config.ts    站点元数据与导航
```

## 版权

除非另有说明，原创文章与图片采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans)，示例代码与网站源代码采用 [MIT License](./LICENSE)。第三方内容与素材遵循其各自声明。
