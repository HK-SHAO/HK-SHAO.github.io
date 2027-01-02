# sf-blog

烧风的博客与作品站。[shao.fun](https://shao.fun/)

## 开发

使用项目指定的 Node、pnpm 和 Vite+，构建校验需要 Python 3.9 及以上版本的标准库。

```sh
vp install --frozen-lockfile
vp run dev
```

## 发布

```sh
vp run check
vp test
vp run build
```

构建会核对备案链接、内容安全策略、站内文件和锚点、图片替代文本、重复 ID、规范地址、站点地图与 RSS。用 `vp run preview` 预览 `dist/`，检查手机窄屏、深浅主题、键盘操作和第三方内容的加载。在干净的 `main` 上运行 `vp run release`，由 GitHub Actions 发布到 GitHub Pages。

## 维护

- 站点资料和备案号见 [site.config.ts](src/site.config.ts)。变更备案号时同步更新[发布校验](scripts/verify-site.py)。访问统计由访客在隐私页主动开启。
- 项目白皮书和技术笔记的标题、摘要、首发日与缩略图见 [articles.ts](src/data/articles.ts)。更新作品时核对实际入口、操作步骤、配图和 `updatedAt`。
- 新增内容从 [条目模板](src/content/entries/_template.mdx) 开始，字段见 [内容模型](src/content.config.ts)。
- 音乐盒网页版维护时，将构建变量 `PUBLIC_MUSICBOX_WEB_READY` 设为 `false`，只显示 B 站入口。
- 从 VOXPOOL 源码同步标志、图标、分享图和《入水》场景。

```sh
vp node scripts/sync-voxpool-brand.mjs /path/to/voxpool
```

- 标志或海报有改动时，按 VOXPOOL 的 `design/posters/README.md` 准备原图，重新导出《入水》。

```sh
uv run /path/to/voxpool/design/posters/press.py dive --preview src/assets/voxpool
```

- 头像矢量图在 `public/icon.svg`，改动后重新导出各尺寸图标。

```sh
vp node scripts/render-icons.mjs
```

- 标题用梦源黑体与梦源宋体的子集。构建提示缺字时，用本机字体重新裁切，再构建一次。

```sh
uv run scripts/subset-fonts.py ~/Library/Fonts
vp fmt src/styles/fonts.css
```

## 版权

原创文章与图片采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans)，示例与站点代码采用 [MIT](./LICENSE)。单篇声明及第三方许可优先。
