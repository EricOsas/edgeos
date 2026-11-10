param(
    [switch]$Check,
    [switch]$Quiet
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$graphPath = Join-Path $root 'graphify-out\graph.json'
$healthPath = Join-Path $root 'graphify-out\health.json'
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

    $nativeErrorPreference = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        if (Test-Path -LiteralPath $graphPath) {
            $graphifyOutput = & graphify update . --no-cluster 2>&1
        } else {
            $graphifyOutput = & graphify extract . --code-only --no-cluster --out . 2>&1
        }
        $graphifyExit = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $nativeErrorPreference
    }
    if ($graphifyExit -ne 0) {
        throw "Graphify refresh failed: $($graphifyOutput | Select-Object -Last 8 | Out-String)"
    }

    $nativeErrorPreference = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $diagnostic = & graphify diagnose multigraph --graph graphify-out/graph.json --json 2>&1
        $diagnosticExit = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $nativeErrorPreference
    }
    if ($diagnosticExit -ne 0) {
        throw "Graphify diagnostic failed: $($diagnostic | Select-Object -Last 8 | Out-String)"
    }
    $diagnosticText = $diagnostic | Out-String
    $diagnosticObject = $diagnosticText | ConvertFrom-Json
    $diagnosticSummary = $diagnosticObject.summary
    if ([int]$diagnosticSummary.missing_endpoint_edges -gt 0 -or [int]$diagnosticSummary.dangling_endpoint_edges -gt 0) {
        throw "Graphify endpoint integrity failed: missing=$($diagnosticSummary.missing_endpoint_edges), dangling=$($diagnosticSummary.dangling_endpoint_edges)"
    }
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($healthPath, ($diagnosticObject | ConvertTo-Json -Depth 20), $utf8)

    $graph = Get-Content -LiteralPath $graphPath -Raw | ConvertFrom-Json
    $nodeCount = @($graph.nodes).Count
    $propertyNames = @($graph.PSObject.Properties.Name)
    $edgeCount = if ($graph.PSObject.Properties.Name -contains 'links') {
        @($graph.links).Count
    } elseif ($graph.PSObject.Properties.Name -contains 'edges') {
        @($graph.edges).Count
    } else {
        0
    }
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
        healthWarnings = @(
            if ([int]$diagnosticSummary.self_loop_edges -gt 0) { "$($diagnosticSummary.self_loop_edges) self-loops" }
            if ([int]$diagnosticSummary.directed_same_endpoint_collapsed_edges -gt 0) { "$($diagnosticSummary.directed_same_endpoint_collapsed_edges) directed same-endpoint collapses" }
        )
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
