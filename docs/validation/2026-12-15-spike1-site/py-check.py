# SPIKE-1 client check with Python's default urllib User-Agent. Dev-only, never shipped (TOOL-1).
import sys
import urllib.request
import urllib.error

base = sys.argv[1]
for p in ["/", "/agent-manifest.json"]:
    req = urllib.request.Request(base + p, headers={"Origin": "https://caller.example"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            body = r.read(40)
            print(f"python-urllib {p} -> {r.status} content-type={r.headers.get('content-type')} acao={r.headers.get('access-control-allow-origin')} bodyStart={body!r}")
    except urllib.error.HTTPError as e:
        print(f"python-urllib {p} -> HTTP {e.code} {e.reason}")
    except Exception as e:
        print(f"python-urllib {p} -> ERROR {e}")
