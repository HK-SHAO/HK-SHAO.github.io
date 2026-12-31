import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent / "dist"
ORIGIN = "https://shao.fun"
MIIT = "https://beian.miit.gov.cn/"
errors = []
pages = {}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.route = "/" + path.relative_to(ROOT).as_posix().removesuffix("index.html")
        self.ids = set()
        self.links = set()
        self.canonical = None
        self.metadata = {}
        self.indexed = True
        self.redirect = False
        self.policy = {}
        self.filing = []
        self.in_filing = False
        self.headings = 0
        self.in_main = False
        self.articles = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if key := attrs.get("id"):
            if key in self.ids:
                errors.append(f"{self.route} 重复 ID #{key}")
            self.ids.add(key)
        if tag == "main":
            self.in_main = True
        if tag == "h1":
            self.headings += 1
        if tag == "meta":
            name = attrs.get("property") or attrs.get("name")
            if name:
                self.metadata[name] = attrs.get("content", "").strip()
            if attrs.get("name") == "robots":
                self.indexed = "noindex" not in attrs["content"]
            if attrs.get("http-equiv") == "refresh":
                self.redirect = True
            if attrs.get("http-equiv") == "content-security-policy":
                for directive in attrs["content"].split(";"):
                    if parts := directive.split():
                        self.policy[parts[0]] = parts[1:]
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs["href"]
        if tag == "img" and "alt" not in attrs:
            errors.append(f"{self.route} 图片缺少 alt")
        if tag == "iframe":
            frame = urlsplit(attrs.get("src", ""))
            origin = f"{frame.scheme}://{frame.netloc}"
            if not attrs.get("title") or origin not in self.policy.get("frame-src", []):
                errors.append(f"{self.route} 检查嵌入页标题和来源 {origin}")
        if attrs.get("target") == "_blank" and not {"noopener", "noreferrer"}.intersection(attrs.get("rel", "").split()):
            errors.append(f"{self.route} 新窗口链接缺少隔离属性")
        if tag == "a":
            self.in_filing = attrs.get("href") == MIIT
            if self.in_main and self.route == "/blog/":
                self.articles.append(urljoin(ORIGIN, attrs["href"]))
        for key in ("href", "src"):
            if value := attrs.get(key):
                self.links.add(value)
        if "srcset" in attrs:
            self.links.update(item.split()[0] for item in attrs["srcset"].split(","))
        if attrs.get("property") == "og:image":
            self.links.add(attrs["content"])

    def handle_data(self, text):
        if self.in_filing:
            self.filing.append(text.strip())

    def handle_endtag(self, tag):
        if tag == "main":
            self.in_main = False
        if tag == "a":
            self.in_filing = False


sitemap = {item.text for item in ElementTree.parse(ROOT / "sitemap-0.xml").iterfind(".//{*}loc")}
for path in ROOT.rglob("*.html"):
    page = Page(path)
    pages[page.route] = page
    address = ORIGIN + page.route
    if not page.redirect:
        for name in ("description", "og:title", "og:image", "og:image:alt", "twitter:card"):
            if not page.metadata.get(name):
                errors.append(f"{page.route} 缺少 {name}")
        if page.metadata.get("og:url") != address:
            errors.append(f"{page.route} 分享地址不符")
        for directive in ("script-src", "style-src"):
            sources = page.policy.get(f"{directive}-elem", page.policy.get(directive, []))
            if "'self'" not in sources or "'unsafe-inline'" in sources:
                errors.append(f"{page.route} 检查安全策略 {directive}")
        if page.headings != 1:
            errors.append(f"{page.route} 应当只有一个主标题")
        if page.filing != ["粤ICP备2026221715号"]:
            errors.append(f"{page.route} 检查备案链接")
        if page.indexed and page.canonical != address:
            errors.append(f"{page.route} canonical 不符")

for address in sitemap ^ {ORIGIN + page.route for page in pages.values() if page.indexed}:
    errors.append(f"{address} 索引设置与 sitemap 不符")

manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
pages["/"].links.add(manifest["start_url"])
pages["/"].links.update(icon["src"] for icon in manifest["icons"])
pages["/"].links.update(shortcut["url"] for shortcut in manifest["shortcuts"])

for page in pages.values():
    if page.redirect:
        destination = pages.get(urlsplit(page.canonical).path)
        if not destination or destination.redirect:
            errors.append(f"{page.route} 无效跳转或多次跳转")
    for link in page.links:
        url = urlsplit(urljoin(ORIGIN + page.route, link))
        if url.scheme not in {"https", "mailto", "data"}:
            errors.append(f"{page.route} 非安全链接 {link}")
        if url.netloc != urlsplit(ORIGIN).netloc:
            continue
        route = unquote(url.path)
        target = pages.get(route)
        if target and url.fragment and unquote(url.fragment) not in target.ids:
            errors.append(f"{page.route} 无效锚点 {link}")
        if not target and route != "/react-client-async/" and not (ROOT / route.lstrip("/")).is_file():
            errors.append(f"{page.route} 文件不存在 {link}")

feed = [item.text for item in ElementTree.parse(ROOT / "rss.xml").iterfind("./channel/item/link")]
if len(feed) != len(set(feed)) or not set(feed) <= sitemap:
    errors.append("RSS 存在重复或未收录的页面")
if feed != pages["/blog/"].articles:
    errors.append("文章列表与 RSS 不符")
if errors:
    raise SystemExit("\n".join(errors))
print(f"已检查 {len(pages)} 个 HTML 文件、{len(sitemap)} 个索引地址和 {len(feed)} 篇订阅文章")
