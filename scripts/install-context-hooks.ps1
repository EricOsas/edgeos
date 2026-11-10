param(
    [switch]$Check
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$hook = Join-Path $root '.githooks\post-commit'
if (-not (Test-Path -LiteralPath $hook)) {
    throw "Tracked post-commit hook not found: $hook"
}

$current = (& git -C $root config --local --get core.hooksPath 2>$null)
if ($LASTEXITCODE -notin @(0, 1)) {
    throw 'Unable to read local core.hooksPath.'
}
$current = if ($null -eq $current) { '' } else { $current.Trim() }
if ($current -and $current -ne '.githooks') {
    throw "Refusing to replace existing local core.hooksPath: $current"
}

if ($Check) {
    [ordered]@{
        root = $root
        current = $current
        requested = '.githooks'
        safe = $true
    } | ConvertTo-Json -Compress
    exit 0
}

& git -C $root config --local core.hooksPath .githooks
if ($LASTEXITCODE -ne 0) {
    throw 'Unable to set local core.hooksPath.'
}

$verified = (& git -C $root config --local --get core.hooksPath).Trim()
if ($verified -ne '.githooks') {
    throw "Unexpected core.hooksPath after install: $verified"
}

Write-Output 'Installed repository-local EdgeOS context hooks at .githooks.'
