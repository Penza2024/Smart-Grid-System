// Utility to compute halo radius (meters) from current (amps) or power (watts)
// Compute intensity in the range [0,1] based on current (amps) or power (watts).
// Intensity will be used to modulate color opacity/saturation of the halo.
export function computeIntensity({ current, power }: { current?: number | null; power?: number | null }): number {
  const cur = current ?? null;
  const p = power ?? null;

  if (cur != null) {
    const capped = Math.max(0, Math.min(200, cur));
    return capped / 200; // 0..1
  }
  if (p != null) {
    const capped = Math.max(0, Math.min(50000, p));
    return capped / 50000; // 0..1
  }
  return 0.2; // default low intensity
}

// Keep computeHaloRadius for backward compatibility; returns a reasonable fixed band scaled by power if no current.
export function computeHaloRadius({ current, power }: { current?: number | null; power?: number | null }): number {
  // For residential areas use smaller halos: base 250m, vary +/- 300m by intensity
  const base = 250;
  const intensity = computeIntensity({ current, power });
  const radius = Math.round(base + (intensity - 0.2) * 300);
  return Math.max(50, Math.min(1000, radius));
}

export default computeHaloRadius;
