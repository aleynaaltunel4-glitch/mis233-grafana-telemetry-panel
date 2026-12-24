import React, { useEffect, useMemo, useState } from 'react';
import { analyzeTelemetry, TelemetryPoint } from './aiInsights';

export interface PanelOptions {
  title: string;
  accentColor: string;
  compactMode: boolean;
  websocketUrl?: string;
}

interface Props {
  options: PanelOptions;
  querySeries?: TelemetryPoint[];
}

const FALLBACK_SERIES: TelemetryPoint[] = [
  { timestamp: '10:00', value: 42 },
  { timestamp: '10:05', value: 45 },
  { timestamp: '10:10', value: 44 },
  { timestamp: '10:15', value: 78 },
  { timestamp: '10:20', value: 47 },
];

export const TelemetryPanel: React.FC<Props> = ({ options, querySeries }) => {
  const [livePoints, setLivePoints] = useState<TelemetryPoint[]>(
    querySeries && querySeries.length > 0 ? querySeries : FALLBACK_SERIES
  );
  const [selectedPoint, setSelectedPoint] = useState<TelemetryPoint | null>(null);
  const [wsStatus, setWsStatus] = useState<'idle' | 'connected' | 'fallback'>('idle');

  useEffect(() => {
    if (querySeries && querySeries.length > 0) {
      setLivePoints(querySeries);
    }
  }, [querySeries]);

  useEffect(() => {
    if (!options.websocketUrl) {
      setWsStatus('idle');
      return;
    }

    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(options.websocketUrl);
      socket.onopen = () => setWsStatus('connected');
      socket.onerror = () => setWsStatus('fallback');
      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as TelemetryPoint;
          if (typeof parsed.value === 'number' && parsed.timestamp) {
            setLivePoints((prev) => [...prev.slice(-29), parsed]);
          }
        } catch {
          // Ignore malformed frames
        }
      };
    } catch {
      setWsStatus('fallback');
    }

    return () => {
      socket?.close();
    };
  }, [options.websocketUrl]);

  const insight = useMemo(() => analyzeTelemetry(livePoints), [livePoints]);
  const maxVal = Math.max(...livePoints.map((p) => p.value), 1);

  return (
    <section
      style={{
        border: `1px solid ${options.accentColor}`,
        borderRadius: 10,
        padding: options.compactMode ? 12 : 18,
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <header style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0 }}>{options.title}</h3>
          <small style={{ opacity: 0.8 }}>Developed by Aleyna Altunel, Fall 2026</small>
        </div>
        <span style={{ fontSize: 12 }}>WS: {wsStatus}</span>
      </header>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.max(livePoints.length, 1)}, minmax(24px, 1fr))`,
          alignItems: 'end',
          gap: 6,
          height: options.compactMode ? 90 : 140,
          marginTop: 14,
        }}
      >
        {livePoints.map((pt) => {
          const heightPct = Math.max(8, Math.round((pt.value / maxVal) * 100));
          return (
            <button
              key={`${pt.timestamp}-${pt.value}`}
              type="button"
              title={`${pt.timestamp}: ${pt.value}`}
              onClick={() => setSelectedPoint(pt)}
              style={{
                height: `${heightPct}%`,
                backgroundColor: options.accentColor,
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
              }}
            />
          );
        })}
      </div>

      <div style={{ marginTop: 12, fontSize: 13 }}>
        <strong>AI Insight:</strong> {insight.headline} (mean: {insight.mean}, latest: {insight.latest})
        <div>{insight.recommendation}</div>
        {selectedPoint && (
          <div style={{ marginTop: 6 }}>
            Selected: {selectedPoint.timestamp} → <strong>{selectedPoint.value}</strong>
          </div>
        )}
      </div>
    </section>
  );
};