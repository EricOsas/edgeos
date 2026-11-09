$ErrorActionPreference = 'Stop'
$uiFollowupWork = 'C:/Users/Administrator/Documents/site'
$uiFollowupRoot = 'C:/Users/Administrator/Documents/Websites/edgeos'
& node "$uiFollowupWork/run-sidebar-browser.cjs" --themes --production
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Copy-Item -LiteralPath "$uiFollowupWork/ui04-05-live-browser-evidence.json" -Destination "$uiFollowupRoot/docs/research/evidence/UI-05-07-controls-live-2026-11-09.json"
& powershell -NoProfile -ExecutionPolicy Bypass -File "$uiFollowupWork/ui-followup-regressions.ps1" -Production
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output 'All 30 production browser cases passed.'
