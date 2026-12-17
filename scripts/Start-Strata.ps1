param([switch]$Check)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$node = (Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if (!$node -and (Get-Command Get-AppxPackage -ErrorAction SilentlyContinue)) {
    $runtime = Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' |
        Sort-Object Version -Descending | Select-Object -First 1
    if ($runtime) {
        $node = Join-Path $runtime.InstallLocation 'dependencies\node\bin\node.exe'
    }
}
if (!$node -or !(Test-Path -LiteralPath $node)) { throw 'Please install Node.js 24 LTS and reopen PowerShell.' }
$next = Join-Path $root 'node_modules\next\dist\bin\next'
if (!(Test-Path -LiteralPath $next)) { throw 'Run pnpm install --frozen-lockfile from the project folder first.' }
Push-Location -LiteralPath $root
try {
    if ($Check) { & $node $next --version }
    else { & $node $next dev --webpack --hostname 127.0.0.1 }
} finally {
    Pop-Location
}
