# sf-blog

烧风的博客与作品站。[shao.fun](https://shao.fun/)

## 开发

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

用 `vp run preview` 预览 `dist/`。在干净的 `main` 上运行 `vp run release`，由 GitHub Actions 发布到 GitHub Pages。

## 维护

- 新增内容从 [条目模板](src/content/entries/_template.mdx) 开始，字段见 [内容模型](src/content.config.ts)。
- 音乐盒网页版维护时，将构建变量 `PUBLIC_MUSICBOX_WEB_READY` 设为 `false`，只显示 B 站入口。
- 从 VOXPOOL 源码重建依赖图。[当前快照](public/voxpool/dependencies.json)

```sh
vpx scripts/sync-voxpool-dependencies.mjs /path/to/voxpool 007f2670
```

## 版权

原创文章与图片采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans)，示例与站点代码采用 [MIT](./LICENSE)。单篇声明及第三方许可优先。
