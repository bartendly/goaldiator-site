"""Check static search signals and asset paths without sending indexing requests."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
import json
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).parent
DEPLOYED = "https://bartendly.github.io/goaldiator-site/"
BASE = sys.argv[1].rstrip("/") + "/" if len(sys.argv) > 1 else DEPLOYED
LIVE = len(sys.argv) > 1
ALIASES = {"fr": BASE, "en": BASE + "en/", "x-default": BASE}

def read(path):
    if not LIVE:
        return (ROOT / path).read_text(encoding="utf-8")
    route = {"index.html": "", "en/index.html": "en/"}.get(path, path)
    req = Request(urljoin(BASE, route), headers={"User-Agent": "OAI-SearchBot", "Cache-Control": "no-cache"})
    with urlopen(req, timeout=15) as rsp:
        assert rsp.status == 200 and "noindex" not in rsp.headers.get("X-Robots-Tag", "").lower(), route
        return rsp.read().decode("utf-8")

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.meta = [], {}
        self.lang = ""
        self.types, self.title, self.nodes = [], "", []
        self.in_json = self.in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "link":
            self.links.append(a)
        if tag == "meta":
            self.meta[a.get("name", a.get("property"))] = a.get("content", "")
        if tag == "script":
            self.in_json = a.get("type") == "application/ld+json"
        if tag == "title":
            self.in_title = True
        if tag in {"img","a"}:
            self.nodes.append(a)

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_json = False
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_json:
            self.types.append(json.loads(data))
        if self.in_title:
            self.title += data

for locale,path in [("fr","index.html"),("en","en/index.html")]:
    page=Page()
    page.feed(read(path))
    assert page.lang == locale and "Goaldiator" in page.title
    assert len(page.meta["description"]) >= 100
    assert "noindex" not in page.meta.get("robots","").lower()
    assert [a["href"] for a in page.links if a.get("rel")=="canonical"] == [ALIASES[locale]]
    assert {a["hreflang"]:a["href"] for a in page.links if a.get("rel")=="alternate"} == ALIASES
    assert page.meta["og:url"] == ALIASES[locale]
    assert page.meta["og:image"] == BASE + "assets/goaldiator-wide.webp"
    game,=page.types
    assert game["@type"]=="VideoGame" and game["url"]==ALIASES[locale]
    assert game["offers"]["price"]=="0" and "aggregateRating" not in game
    switch="en/" if locale=="fr" else "../"
    assert any(a.get("href")==switch for a in page.nodes)
    for a in [*page.nodes,*page.links]:
        href=a.get("src") or a.get("href","")
        if href.startswith(("http:","https:","#")) or not href or href==switch:
            continue
        if LIVE:
            with urlopen(urljoin(ALIASES[locale],href),timeout=15) as rsp:
                assert rsp.status==200, href
        else:
            assert (ROOT / Path(path).parent / urlsplit(href).path).exists(), href
    print(locale, "canonical, metadata, reciprocal languages, disclosure, assets OK")
urls={e.text for e in ET.fromstring(read("sitemap.xml")).iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
assert urls=={BASE,BASE+"en/"}
robots=read("robots.txt")
assert "User-agent: OAI-SearchBot\nAllow: /" in robots and "Sitemap: "+BASE+"sitemap.xml" in robots
print("Sitemap and project robots file OK; host-root scope must be checked separately.")
