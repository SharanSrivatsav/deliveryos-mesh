# Runs the official Stage One check against the deployed DevOps site with ONE real Google model request.
# Run it yourself, in your own PowerShell window:
#   powershell -NoProfile -ExecutionPolicy Bypass -File d:\deliveryos-mesh\tools\run-p2.ps1
# The key is typed at a hidden prompt, lives only in this process, and is never written to a file or a command line.
$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent
$ref = "$repo\reference\agentic-web"
$url = 'https://deliveryos-devops.pages.dev/'
$secure = Read-Host 'Google AI Studio API key (input is hidden)' -AsSecureString
$key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
if ($key.Length -lt 20) { Write-Output 'That does not look like a key. Nothing was run.'; exit 2 }
try {
  $env:CONFORMANCE_GEMINI_API_KEY = $key
  Set-Location $ref
  $ErrorActionPreference = 'Continue'
  $output = @(node conformance/check_site.mjs $url 2>&1 | ForEach-Object { "$_"; Write-Host "$_" })
  $code = $LASTEXITCODE
} finally {
  Remove-Item Env:\CONFORMANCE_GEMINI_API_KEY -ErrorAction SilentlyContinue
}
$text = $output -join "`n"
if ($text.Contains($key)) { Write-Output 'The output contained the key, so nothing was saved. Tell the assistant.'; exit 3 }
$key = $null
$stamp = (Get-Date).ToUniversalTime().ToString('yyyy-MM-dd')
$file = "$repo\docs\validation\$stamp-p2-gemini-$(git -C $repo rev-parse --short HEAD).txt"
$head = @(
  'Official Stage One check with a real model request (P2)',
  "time (UTC): $((Get-Date).ToUniversalTime().ToString('o'))",
  "validator: conformance/check_site.mjs at $(git -C $ref rev-parse HEAD)",
  "site: $url",
  "repository HEAD when run: $(git -C $repo rev-parse --short HEAD)",
  'provider: Google AI Studio (key given through CONFORMANCE_GEMINI_API_KEY, not recorded)',
  "command: node conformance/check_site.mjs $url",
  "exit code: $code",
  '')
[IO.File]::WriteAllText($file, (($head + $output) -join "`n").TrimEnd() + "`n", (New-Object Text.UTF8Encoding($false)))
Write-Output "Saved $file"
