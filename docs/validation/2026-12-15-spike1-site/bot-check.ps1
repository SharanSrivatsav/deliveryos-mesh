param([Parameter(Mandatory=$true)][string]$Base, [Parameter(Mandatory=$true)][string]$Label)
# SPIKE-1 supplementary: which client User-Agents does the host's bot check block? (hosting-plan section 8.1 step 5)
$Base = $Base.TrimEnd('/')
$date = (Get-Date).ToUniversalTime().ToString('yyyy-MM-dd')
$file = "d:\deliveryos-mesh\docs\validation\$date-spike1-$Label-botcheck.txt"
$out = @()
$out += "SPIKE-1 supplementary bot-check: $Label"
$out += "URL under test: $Base/agent-manifest.json"
$out += "time (UTC): $((Get-Date).ToUniversalTime().ToString('yyyy-MM-dd HH:mm:ss'))"
$out += "tested commit: $(git -C d:\deliveryos-mesh rev-parse --short HEAD) ; node $(node --version) ; python $(python --version 2>&1)"
$out += ""
$uas = @(
  @('curl default', ''),
  @('python-urllib default (Python-urllib/3.15)', 'Python-urllib/3.15'),
  @('python-requests style', 'python-requests/2.32.3'),
  @('node-fetch/undici style', 'node'),
  @('Go http client', 'Go-http-client/2.0'),
  @('browser-like (Chrome)', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'),
  @('empty User-Agent', ' ')
)
foreach ($u in $uas) {
  if ($u[1] -eq '') { $code = curl.exe -sS -o NUL --max-time 30 -w "%{http_code}" "$Base/agent-manifest.json" 2>&1 }
  else { $code = curl.exe -sS -o NUL --max-time 30 -A $u[1] -w "%{http_code}" "$Base/agent-manifest.json" 2>&1 }
  $out += ("{0,-45} -> {1}" -f $u[0], $code)
}
$out += ""
$out += "--- body of the Python urllib refusal (first 300 chars), fetched by urllib itself:"
$py = @"
import urllib.request, urllib.error, sys
try:
    urllib.request.urlopen(sys.argv[1], timeout=30).read(10)
    print('no error')
except urllib.error.HTTPError as e:
    b = e.read(300).decode('utf-8', 'replace')
    print('HTTP', e.code, e.reason)
    print('server header:', e.headers.get('server'))
    print('cf-mitigated header:', e.headers.get('cf-mitigated'))
    print('body:', b)
"@
$tmp = "$env:TEMP\bodycheck.py"
[IO.File]::WriteAllText($tmp, $py)
$out += (python $tmp "$Base/agent-manifest.json" 2>&1 | ForEach-Object { "$_" })
[IO.File]::WriteAllLines($file, $out)
"written $file"
