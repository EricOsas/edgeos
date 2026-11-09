param([switch]$Production)
$ErrorActionPreference = 'Stop'
$uiFollowupRoot = 'C:/Users/Administrator/Documents/Websites/edgeos'
$uiFollowupWork = 'C:/Users/Administrator/Documents/site'
$uiFollowupTarget = if ($Production) { 'live' } else { 'local' }
foreach ($uiFollowupKind in @('sidebar', 'chart')) {
    $uiFollowupArgs = @("$uiFollowupWork/run-sidebar-browser.cjs")
    if ($uiFollowupKind -eq 'chart') { $uiFollowupArgs += '--chart' }
    if ($Production) { $uiFollowupArgs += '--production' }
    & node @uiFollowupArgs
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    $uiFollowupPrefix = if ($uiFollowupKind -eq 'chart') { 'ui18-' } else { 'sidebar-refinement-' }
    if ($Production) { $uiFollowupPrefix += 'live-' }
    Copy-Item -LiteralPath "$uiFollowupWork/${uiFollowupPrefix}browser-evidence.json" -Destination "$uiFollowupRoot/docs/research/evidence/UI-05-07-$uiFollowupKind-$uiFollowupTarget-2026-11-09.json"
}
Write-Output "Sidebar and chart regressions passed: $uiFollowupTarget"
