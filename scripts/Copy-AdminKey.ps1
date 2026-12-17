# Copy the local dashboard key without echoing it in the console.
$ErrorActionPreference = 'Stop'
$path = Join-Path (Split-Path -Parent $PSScriptRoot) '.env.local'
$line = Get-Content -LiteralPath $path | Where-Object { $_ -match '^STRATA_ADMIN_KEY=' } | Select-Object -First 1
if (!$line) { throw 'STRATA_ADMIN_KEY is missing from .env.local' }
Set-Clipboard -Value ($line -replace '^STRATA_ADMIN_KEY=', '')
Write-Output 'Owner key copied. Paste it into the Strata dashboard. Clear your clipboard after signing in.'
