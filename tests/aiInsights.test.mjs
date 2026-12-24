import test from 'node:test';
import assert from 'node:assert/strict';

function analyzeSeries(values) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const anomalies = values.filter((v) => Math.abs(v - mean) > mean * 0.5);
  return { mean, anomalyCount: anomalies.length };
}

test('detects spike anomaly in telemetry series', () => {
  const result = analyzeSeries([40, 42, 41, 140, 43]);
  assert.equal(result.anomalyCount, 1);
  assert.ok(result.mean > 50);
});