from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

root = Path("public")
urls = set()
for loc in ElementTree.parse(root / "sitemap.xml").iterfind(".//{*}loc"):
    address = urlsplit(loc.text)
    if address.scheme != "https" or address.netloc != "www.mrm777.win":
        raise ValueError(loc.text)
    page = root / address.path.lstrip("/") / "index.html"
    if not page.exists() or "noindex" in page.read_text(encoding="utf8").lower():
        raise ValueError(page)
    urls.add(loc.text)
if "https://www.mrm777.win/" not in urls:
    raise ValueError("Missing homepage")
(root / "pages.txt").write_text("\n".join(sorted(urls)) + "\n", encoding="utf8")
print(len(urls), "verified pages")
