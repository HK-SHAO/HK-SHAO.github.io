# 体素池核《入水》

[海报](index.html) · [送印 PDF](voxpool-poster.pdf) · [网页海报](../../src/assets/voxpool/poster.webp) · [分享图](../../src/assets/voxpool/share.jpg)

[场景](scene.vpool)里有 108 颗空心金属球。在 [VOXPOOL 网页版](https://voxpool.shao.fun/)选择「进入世界」「新建世界」「导入文件」，球会沿着台阶滚入水中。[海报原图](scene.png)使用独立的[拍摄机位](render-settings.json)，把时间停在第一帧。

成品为 300 × 450 mm，四边各留 3 mm 出血。3600 × 4800 的原图印在 252 × 336 mm 的区域内，约 363 ppi。送印稿使用 PSO Coated v3（FOGRA51），图像以 CMYK JPEG 存储，中英文字标保留矢量，网址嵌入 [Sarasa UI SC](fonts/README.md)。

## 导出

在博客仓库根目录运行。PDF 工具复用名片工程的 Playwright、uv 和色彩管理配置。网页海报另需 cwebp。

```sh
(cd design/business-card && vp install --frozen-lockfile && vp run --no-cache browser:install)
vp node design/voxpool-poster/export.mjs
vp node design/voxpool-poster/web.mjs
```

可以用 `VOXPOOL_POSTER_ICC` 指定本机的 `PSOcoated_v3.icc`，默认从 [ECI](https://eci.org/lib/exe/pso-coated_v3.zip) 下载并校验。

## 重新拍摄

使用 VOXPOOL 0.29.1（`bfb6e4a7`，存档格式 10）和支持 WebGPU 的 Chrome。在博客仓库根目录执行以下命令，将渲染脚本、机位和场景放入 VOXPOOL 的本地测试目录。

```sh
renderer=/path/to/raygame
poster=design/voxpool-poster
capture="$renderer/.local/tests/voxpool-poster"
mkdir -p "$capture"
cp "$poster"/native-source/{index.html,capture.ts} "$poster"/{render-settings.json,scene.vpool} "$capture/"
(cd "$renderer" && vp install --frozen-lockfile && vp run dev --host 127.0.0.1 --port 40619 --strictPort)
```

在另一终端的博客仓库根目录运行 `vp node design/voxpool-poster/native-source/render.mjs`，再执行导出步骤。
