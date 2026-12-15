param([Parameter(Mandatory=$true)][string]$Base, [Parameter(Mandatory=$true)][string]$Label, [string]$Content = 'assets')
# SPIKE-1 checks (docs/hosting-plan.md section 8.1). Writes docs/validation/<date>-spike1-<Label>.txt
$ErrorActionPreference = 'Continue'
$Base = $Base.TrimEnd('/')
$site = 'd:\deliveryos-mesh\docs\validation\2026-12-15-spike1-site'
$date = (Get-Date).ToUniversalTime().ToString('yyyy-MM-dd')
$file = "d:\deliveryos-mesh\docs\validation\$date-spike1-$Label.txt"
$out = @()
$out += "SPIKE-1 raw output: $Label"
$out += "URL under test: $Base"
$out += "time (UTC): $((Get-Date).ToUniversalTime().ToString('yyyy-MM-dd HH:mm:ss'))"
$out += "working directory: $site"
$out += "tested commit: $(git -C d:\deliveryos-mesh rev-parse --short HEAD) ; dirty tree: $([bool](git -C d:\deliveryos-mesh status --porcelain))"
$out += "node: $(node --version) ; curl: $((curl.exe --version | Select-Object -First 1))"
$out += "deployed content: docs/validation/2026-12-15-spike1-site/$Content"
$out += ""

$paths = @('/', '/index.html', '/agent-manifest.json', '/deliveryos_testing.network.json', '/links.json', '/agent-mcp.json',
  '/.well-known/nsdeploy.json', '/.well-known/nsdeploy-agent.json', '/runtime/sandbox-worker.js',
  '/bridge/action-bridge.html', '/bridge/action-bridge', '/styles.css', '/js/app.js', '/data/other.json')
$out += "##### A. curl -sS -I with Origin: https://caller.example (no redirects followed)"
foreach ($p in $paths) {
  $out += ""
  $out += "--- command: curl.exe -sS -I --max-time 30 -H `"Origin: https://caller.example`" $Base$p"
  $r = curl.exe -sS -I --max-time 30 -H "Origin: https://caller.example" "$Base$p" 2>&1 | ForEach-Object { "$_" }
  $out += $r
  $out += "exit: $LASTEXITCODE"
}

$out += ""
$out += "##### B. Missing paths (status, content type, redirect target)"
foreach ($p in @('/missing.json', '/missing-page', '/missing/deep/path.js')) {
  $line = curl.exe -sS -o NUL --max-time 30 -w "%{http_code} content-type=%{content_type} redirect=%{redirect_url}" "$Base$p" 2>&1
  $out += "command: curl.exe -sS -o NUL -w ... $Base$p"
  $out += "result: $line"
}
$out += ""
$out += "GET /missing-page body (first 120 chars):"
$out += ((curl.exe -sS --max-time 30 "$Base/missing-page" 2>&1) -join '' ).Substring(0, [Math]::Min(120, ((curl.exe -sS --max-time 30 "$Base/missing-page" 2>&1) -join '').Length))
$out += "GET /missing.json body (first 120 chars):"
$mj = ((curl.exe -sS --max-time 30 "$Base/missing.json" 2>&1) -join '')
$out += $mj.Substring(0, [Math]::Min(120, $mj.Length))

$out += ""
$out += "##### C. Does / serve index.html? GET / body (first 100 chars)"
$root = ((curl.exe -sS --max-time 30 "$Base/" 2>&1) -join '')
$out += $root.Substring(0, [Math]::Min(100, $root.Length))
$out += "contains 'SPIKE-1 test page': $($root -match 'SPIKE-1 test page')"

$out += ""
$out += "##### D. .html redirects followed (curl -L), final status and URL"
foreach ($p in @('/index.html', '/bridge/action-bridge.html')) {
  $line = curl.exe -sS -o NUL -L --max-time 30 -w "final=%{http_code} url=%{url_effective} redirects=%{num_redirects}" "$Base$p" 2>&1
  $out += "command: curl.exe -sS -o NUL -L -w ... $Base$p"
  $out += "result: $line"
}

$out += ""
$out += "##### E. Default-UA clients on / and /agent-manifest.json"
foreach ($p in @('/', '/agent-manifest.json')) {
  $line = curl.exe -sS -o NUL --max-time 30 -w "%{http_code}" "$Base$p" 2>&1
  $out += "curl default User-Agent $p -> $line"
}
$out += "--- command: node client-check.mjs $Base"
$out += (node "$site\client-check.mjs" $Base 2>&1 | ForEach-Object { "$_" })
$out += "exit: $LASTEXITCODE"
$out += "--- command: python py-check.py $Base"
$out += (python "$site\py-check.py" $Base 2>&1 | ForEach-Object { "$_" })
$out += "exit: $LASTEXITCODE"

[IO.File]::WriteAllLines($file, $out)
"written $file"
