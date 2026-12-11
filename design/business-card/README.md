# 个人名片

[HTML 源稿](index.html) · [送印 PDF](business-card.pdf)

正反各一页，成品 90 × 54 mm，四边各 3 mm 出血。PDF 使用 CMYK，嵌入 Sarasa UI SC 和 PSO Coated v3（FOGRA51）。正面小字与二维码用单黑。

## 重建

在本目录使用 Vite+ 和 uv。已用 Python 3.15.3、uv 0.13.14 验证。

```sh
vp install --frozen-lockfile
vp run --no-cache browser:install
vp run --no-cache build
```

可用 `BUSINESS_CARD_ICC` 指定原版 `PSOcoated_v3.icc`，默认从 ECI 下载并校验。[ICC 配置包](https://eci.org/lib/exe/pso-coated_v3.zip) · [字体说明](fonts/README.md)

修改二维码链接时，同步更新 HTML 内的矢量图形。构建从成品 PDF 解码核对地址。
