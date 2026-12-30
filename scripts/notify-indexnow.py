from pathlib import Path
import json,sys,urllib.request as http
from urllib.parse import urlsplit

host = "www.mrm777.win"
key = next(p.stem for p in Path("static").glob("?"*32+".txt"))
urls = Path("public/pages.txt").read_text().splitlines()
if len(sys.argv)>1:
    urls = [u for u in urls if urlsplit(u).path in sys.argv[1:]]
assert urls and all(urlsplit(u).netloc == host for u in urls)
location = f"https://{host}/{key}.txt"
with http.urlopen(location, timeout=18) as response:
    assert response.read().decode().strip() == key
print("Public key verified",flush=True)
data = json.dumps(dict(host=host,key=key,keyLocation=location,urlList=urls)).encode()
request = http.Request("https://api.indexnow.org/indexnow",data,{"Content-Type":"application/json; charset=utf-8"})
with http.urlopen(request,timeout=20) as response:
    print("IndexNow",response.status,len(urls))
