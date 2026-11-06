# EdgeOS — Cloudflare Tunnel publish package (run on this local machine)
> Historical deployment proposal, superseded by [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Current production policy permits only the existing `keen-mango-7h4k.here.now` site. Do not start tunnels or deploy another site from these instructions.


Interim public URL via Cloudflare Tunnel while here.now publishing happens on your Frankfurt VPS.
EdgeOS is reachable now at a trycloudflare.com URL; for a permanent hostname, create a named Cloudflare Tunnel + Cloudflare Access later.

## What's installed
- `C:\Users\Administrator\bin\cloudflared.exe` (v2026.10.7) — official Cloudflare binary from GitHub releases.

## Quick test (ephemeral, no account needed)
From `C:\Users\Administrator\bin`:
```cmd
cloudflared.exe tunnel --url http://localhost:8765
```
The EdgeOS dev server must be running on `http://127.0.0.1:8765` first:
```cmd
cd C:\Users\Administrator\Documents\Websites\edgeos
python -m http.server 8765 --bind 127.0.0.1
```
Output gives a URL like `https://<name>.trycloudflare.com` — serves EdgeOS (verified: 200, correct title, no console errors).

## Windowless background launcher
`C:\Users\Administrator\Documents\Websites\_sync\run-cloudflared.vbs` launches cloudflared hidden (WScript, `shell.Run cmd, 0`). Use it with Task Scheduler if you want the tunnel to restart with the machine.

## Limitations of trycloudflare
- Account-less tunnel: no uptime guarantee, URL changes on each restart.
- Not production-grade for private trading data.
- For a permanent private EdgeOS URL: create a named tunnel (`cloudflared tunnel create edgeos`), point it at `localhost:8765`, and add Cloudflare Access (free tier) for password-like identity gating.

## EdgeOS privacy note (brief §14)
Do not treat the trycloudflare URL as a permanent private home for proprietary strategy data. Use it for review/demo only; final private deployment goes through here.now (password-protected) on your Frankfurt VPS, or a named Cloudflare Tunnel + Access you control.

## Files
- `C:\Users\Administrator\bin\cloudflared.exe` — official binary.
- `C:\Users\Administrator\Documents\Websites\_sync\run-cloudflared.vbs` — windowless launcher.
