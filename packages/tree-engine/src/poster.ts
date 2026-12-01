import { PresetId, TREE_PRESETS } from "./presets";

/**
 * Generates an instant, zero-network SVG data URL poster matching the exact
 * preset palette and vertical tree/ring framing, preventing wrong-theme flashes
 * or blank black screens on WebGL unavailability / context loss.
 */
export function createThemePosterDataUrl(
  presetId: PresetId = "douyin-rose-gold",
  aspect: "portrait" | "landscape" = "portrait"
): string {
  const preset = TREE_PRESETS[presetId];
  const width = aspect === "portrait" ? 780 : 1440;
  const height = aspect === "portrait" ? 1688 : 900;
  const cx = width * 0.5;
  const starY = height * (aspect === "portrait" ? 0.25 : 0.23);
  const baseY = height * (aspect === "portrait" ? 0.60 : 0.62);
  const coneHalfW = width * (aspect === "portrait" ? 0.24 : 0.135);
  const ringRx = width * (aspect === "portrait" ? 0.44 : 0.34);
  const ringRy = height * (aspect === "portrait" ? 0.095 : 0.135);

  // Build 4.75-turn spiral ribbon path
  const ribbonSegments: string[] = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const theta = Math.PI * 2 * 4.75 * u + 0.35;
    const r = coneHalfW * Math.pow(1 - u, 1.04);
    const x = cx + Math.cos(theta) * r;
    const y = baseY - (baseY - starY) * u + Math.sin(theta) * r * 0.16 * (1 - u);
    ribbonSegments.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }

  // 5-pointed star polygon at (cx, starY)
  const starPts: string[] = [];
  const starOuter = aspect === "portrait" ? 20 : 22;
  const starInner = starOuter * 0.4;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? starOuter : starInner;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    starPts.push(
      `${(cx + Math.cos(ang) * r).toFixed(1)},${(starY + Math.sin(ang) * r).toFixed(1)}`
    );
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${preset.starCoreHex}" stop-opacity="0.95"/>
      <stop offset="40%" stop-color="${preset.starCoronaHex}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${preset.backgroundHex}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="coneGlow" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="${preset.foliagePalette[1]}" stop-opacity="0.45"/>
      <stop offset="55%" stop-color="${preset.foliagePalette[0]}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${preset.foliagePalette[2]}" stop-opacity="0.22"/>
    </linearGradient>
    <radialGradient id="ringField" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${preset.backgroundHex}" stop-opacity="0"/>
      <stop offset="26%" stop-color="${preset.backgroundHex}" stop-opacity="0.92"/>
      <stop offset="36%" stop-color="${preset.vortexPalette[0]}" stop-opacity="0.42"/>
      <stop offset="52%" stop-color="${preset.vortexPalette[1]}" stop-opacity="0.32"/>
      <stop offset="70%" stop-color="${preset.vortexPalette[2]}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${preset.backgroundHex}" stop-opacity="0"/>
    </radialGradient>
    <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="4"/>
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="${preset.backgroundHex}"/>
  <ellipse cx="${cx}" cy="${baseY + ringRy * 0.28}" rx="${ringRx * 1.42}" ry="${ringRy * 1.65}" fill="url(#ringField)"/>
  <ellipse cx="${cx}" cy="${baseY + ringRy * 0.24}" rx="${ringRx * 0.72}" ry="${ringRy * 0.72}" fill="none" stroke="${preset.vortexPalette[0]}" stroke-opacity="0.42" stroke-width="3" stroke-dasharray="3 9"/>
  <ellipse cx="${cx}" cy="${baseY + ringRy * 0.26}" rx="${ringRx * 0.92}" ry="${ringRy * 0.94}" fill="none" stroke="${preset.vortexPalette[1]}" stroke-opacity="0.34" stroke-width="2.5" stroke-dasharray="2 10"/>
  <ellipse cx="${cx}" cy="${baseY + ringRy * 0.28}" rx="${ringRx * 1.14}" ry="${ringRy * 1.18}" fill="none" stroke="${preset.vortexPalette[0]}" stroke-opacity="0.24" stroke-width="2" stroke-dasharray="2 12"/>
  <polygon points="${cx},${starY} ${cx - coneHalfW},${baseY} ${cx + coneHalfW},${baseY}" fill="url(#coneGlow)" filter="url(#softBlur)"/>
  <path d="${ribbonSegments.join(" ")}" fill="none" stroke="${preset.ribbonHaloHex}" stroke-opacity="0.52" stroke-width="7" stroke-linecap="round" filter="url(#softBlur)"/>
  <path d="${ribbonSegments.join(" ")}" fill="none" stroke="${preset.ribbonCoreHex}" stroke-opacity="0.88" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 4"/>
  <circle cx="${cx}" cy="${starY}" r="${starOuter * 2.6}" fill="url(#starGlow)"/>
  <polygon points="${starPts.join(" ")}" fill="${preset.starCoreHex}"/>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
