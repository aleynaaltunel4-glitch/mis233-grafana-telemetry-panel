
# Aleyna Telemetry Panel (MIS 233.01 Final Project)

Developed by **Aleyna Altunel**, Fall 2026.

## Structure
- `src/plugin.json`: Grafana panel plugin metadata
- `src/TelemetryPanel.tsx`: Panel UI with author attribution, options, WebSocket/fallback stream, and click selection
- `src/aiInsights.ts`: Client-side telemetry analysis (mean, trend, anomaly detection)
- `tests/aiInsights.test.mjs`: Unit tests
- `scripts/build.mjs`: Copies metadata to `dist/plugin.json`

## Run & Verify
```bash
npm test
npm run build
```

## Claimed Bonuses (Self-Assessment)
- GitHub public repository
- Documentation / README
- Client-side AI / telemetry analysis
- WebSocket live-data support (with fallback)
- Unit tests


```
