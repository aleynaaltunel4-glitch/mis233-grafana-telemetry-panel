export interface TelemetryPoint {
  timestamp: string;
  value: number;
}

export interface AiInsightReport {
  headline: string;
  trend: 'rising' | 'falling' | 'stable';
  mean: number;
  latest: number;
  anomalies: TelemetryPoint[];
  recommendation: string;
}

export function analyzeTelemetry(points: TelemetryPoint[]): AiInsightReport {
  if (points.length === 0) {
    return {
      headline: 'No telemetry points received yet.',
      trend: 'stable',
      mean: 0,
      latest: 0,
      anomalies: [],
      recommendation: 'Connect a query or enable the WebSocket/mock stream.',
    };
  }

  const values = points.map((p) => p.value);
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / values.length;
  const latest = values[values.length - 1];

  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);

  const threshold = Math.max(stdDev * 1.5, mean * 0.25);
  const anomalies = points.filter((p) => Math.abs(p.value - mean) > threshold);

  const first = values[0];
  const deltaPct = first !== 0 ? ((latest - first) / Math.abs(first)) * 100 : 0;

  let trend: AiInsightReport['trend'] = 'stable';
  if (deltaPct > 8) trend = 'rising';
  else if (deltaPct < -8) trend = 'falling';

  const headline =
    anomalies.length > 0
      ? `Detected ${anomalies.length} spike/drop anomaly(ies) (${deltaPct.toFixed(1)}% vs start).`
      : `Series is steady (${deltaPct.toFixed(1)}% vs start).`;

  const recommendation =
    trend === 'rising'
      ? 'Check recent load spikes and verify alert thresholds.'
      : trend === 'falling'
        ? 'Confirm upstream ingestion is not dropping packets.'
        : 'Baseline looks healthy; keep sampling interval unchanged.';

  return {
    headline,
    trend,
    mean: Number(mean.toFixed(2)),
    latest,
    anomalies,
    recommendation,
  };
}