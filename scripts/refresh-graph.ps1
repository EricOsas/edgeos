param(
    [switch]$Check,
    [switch]$Quiet
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$graphPath = Join-Path $root 'graphify-out\graph.json'
$tempRoot = Join-Path $env:LOCALAPPDATA 'Temp\opencode'
$backup = $null

function Get-GraphifyVersion {
    $uv = Get-Command uv -ErrorAction Stop
    $toolDir = (& $uv.Source tool dir).Trim()
    if ($LASTEXITCODE -ne 0 -or -not $toolDir) {
        throw 'Unable to resolve the uv tool directory.'
    }
    $python = Join-Path $toolDir 'graphifyy\Scripts\python.exe'
    if (-not (Test-Path -LiteralPath $python)) {
        throw "Graphify interpreter not found: $python"
    }
    $versionOutput = & $python -c "import importlib.metadata; print(importlib.metadata.version('graphifyy'))"
    if ($LASTEXITCODE -ne 0 -or $null -eq $versionOutput) {
        throw 'Unable to read the installed Graphify version.'
    }
    $version = ($versionOutput | Select-Object -Last 1).Trim()
    return $version
}

function Write-Result($value) {
    if (-not $Quiet) {
        $value | ConvertTo-Json -Compress
    }
}

Push-Location $root
try {
    $graphify = Get-Command graphify -ErrorAction Stop
    $version = Get-GraphifyVersion
    if ([version]$version -lt [version]'0.9.105') {
        throw "Graphify 0.9.105 or newer is required; found $version."
    }

    if ($Check) {
        Write-Result ([ordered]@{
            root = $root
            executable = $graphify.Source
            version = $version
            graphExists = Test-Path -LiteralPath $graphPath
        })
        exit 0
    }

    New-Item -ItemType Directory -Force -Path $tempRoot | Out-Null
    $outputDir = Join-Path $root 'graphify-out'
    if (Test-Path -LiteralPath $outputDir) {
        $backup = Join-Path $tempRoot ('edgeos-graphify-backup-' + [guid]::NewGuid().ToString('N'))
        Copy-Item -LiteralPath $outputDir -Destination $backup -Recurse -Force
    }

    if (Test-Path -LiteralPath $graphPath) {
        $graphifyOutput = & graphify update . --no-cluster 2>&1
    } else {
        $graphifyOutput = & graphify extract . --code-only --no-cluster --out . 2>&1
    }
    if ($LASTEXITCODE -ne 0) {
        throw "Graphify refresh failed: $($graphifyOutput | Select-Object -Last 8 | Out-String)"
    }

    $diagnostic = & graphify diagnose multigraph --graph graphify-out/graph.json --json 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Graphify diagnostic failed: $($diagnostic | Select-Object -Last 8 | Out-String)"
    }

    $graph = Get-Content -LiteralPath $graphPath -Raw | ConvertFrom-Json
    $nodeCount = @($graph.nodes).Count
    $edgeCount = if ($null -ne $graph.links) { @($graph.links).Count } else { @($graph.edges).Count }
    if ($nodeCount -lt 1) {
        throw 'Graphify produced an empty graph.'
    }

    if ($backup -and (Test-Path -LiteralPath $backup)) {
        Remove-Item -LiteralPath $backup -Recurse -Force
        $backup = $null
    }
    Write-Result ([ordered]@{
        graph = $graphPath
        version = $version
        nodes = $nodeCount
        edges = $edgeCount
        mode = 'code-only'
        externalModelTokens = 0
    })
} catch {
    $outputDir = Join-Path $root 'graphify-out'
    if (Test-Path -LiteralPath $outputDir) {
        Remove-Item -LiteralPath $outputDir -Recurse -Force
    }
    if ($backup -and (Test-Path -LiteralPath $backup)) {
        Move-Item -LiteralPath $backup -Destination $outputDir -Force
        $backup = $null
    }
    [Console]::Error.WriteLine("EdgeOS Graphify refresh failed; last known-good graph restored when available: $($_.Exception.Message)")
    exit 1
} finally {
    Pop-Location
}
