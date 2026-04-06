import { describe, it, expect } from 'vitest';
import { computeHaloRadius, computeIntensity } from '../heatUtils';

describe('computeHaloRadius', () => {
  it('returns small radius for low current', () => {
  const intensity = computeIntensity({ current: 10 });
  expect(intensity).toBeGreaterThan(0);
  expect(intensity).toBeLessThan(0.2);
  const r = computeHaloRadius({ current: 10 });
  expect(r).toBeGreaterThanOrEqual(50);
  });

  it('returns medium radius for mid current', () => {
  const intensity = computeIntensity({ current: 100 });
  expect(intensity).toBeGreaterThan(0.4);
  expect(intensity).toBeLessThan(0.7);
  const r = computeHaloRadius({ current: 100 });
  expect(r).toBeGreaterThanOrEqual(200);
  expect(r).toBeLessThanOrEqual(700);
  });

  it('returns large radius for high current', () => {
  const intensity = computeIntensity({ current: 180 });
  expect(intensity).toBeGreaterThan(0.8);
  const r = computeHaloRadius({ current: 180 });
  // With residential sizing base=250 and small scaling, expect around ~460m for 180A
  expect(r).toBeGreaterThanOrEqual(450);
  });

  it('falls back to power when current absent', () => {
  const intensity = computeIntensity({ power: 25000 });
  expect(intensity).toBeGreaterThan(0.4);
  const r = computeHaloRadius({ power: 25000 });
  expect(r).toBeGreaterThanOrEqual(200);
  });
});
