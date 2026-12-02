import { PresetId, TREE_PRESETS } from "./presets";

function renderSvgSnowflakeSymbol(): string {
  const arms: string[] = [];
  for (let i = 0; i < 6; i++) {
    const deg = i * 60;
    arms.push(
      `<g transform="rotate(${deg})"><line x1="0" y1="0" x2="0" y2="-10" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><line x1="0" y1="-4.5" x2="-2.8" y2="-6.8" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><line x1="0" y1="-4.5" x2="2.8" y2="-6.8" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/><line x1="0" y1="-7.2" x2="-2.0" y2="-8.9" stroke="currentColor" stroke-width="1.0" stroke-linecap="round"/><line x1="0" y1="-7.2" x2="2.0" y2="-8.9" stroke="currentColor" stroke-width="1.0" stroke-linecap="round"/></g>`
    );
  }
  return `<g id="crystalFlake">${arms.join("")}</g>`;
}

/**
 * Generates an instant, zero-network SVG data URL poster matching the aurora
 * night sky, crystal snowflakes, and vertical tree/ring framing.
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

  const ribbonSegments: string[] = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const theta = Math.PI * 2 * 4.75 * u + 0.35;
    const r = coneHalfW * Math.pow(1 - u, 1.04);
    const x = cx + Math.cos(theta) * r;
    const y =
      baseY - (baseY - starY) * u + Math.sin(theta) * r * 0.16 * (1 - u);
    ribbonSegments.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }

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

  const flakePlacements = [
    [0.14, 0.16, 1.15, 18, 0.72],
    [0.84, 0.14, 1.35, -22, 0.78],
    [0.21, 0.36, 0.9, 34, 0.58],
    [0.79, 0.39, 1.05, 12, 0.64],
    [0.12, 0.66, 1.25, -14, 0.66],
    [0.88, 0.68, 0.95, 28, 0.6],
  ]
    .map(
      ([fx, fy, sc, rot, op]) =>
        `<use href="#crystalFlake" transform="translate(${(width * fx!).toFixed(1)} ${(height * fy!).toFixed(1)}) rotate(${rot}) scale(${sc})" color="${preset.snowPalette[0]}" opacity="${op}"/>`
    )
    .join("");

  const auroraY1 = (height * 0.18).toFixed(1);
  const auroraY2 = (height * 0.32).toFixed(1);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="auroraSky" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="${preset.auroraSkyTopHex}"/>
      <stop offset="58%" stop-color="${preset.backgroundHex}"/>
      <stop offset="100%" stop-color="${preset.auroraSkyHorizonHex}"/>
    </linearGradient>
    <linearGradient id="auroraRibbonA" x1="0%" y1="0%" x2="100%" y2="15%">
      <stop offset="0%" stop-color="${preset.auroraBandPrimaryHex}" stop-opacity="0.06"/>
      <stop offset="32%" stop-color="${preset.auroraBandPrimaryHex}" stop-opacity="0.34"/>
      <stop offset="68%" stop-color="${preset.auroraBandSecondaryHex}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${preset.auroraBandAccentHex}" stop-opacity="0.08"/>
    </linearGradient>
    <radialGradient id="treeContrastMask" cx="50%" cy="45%" r="36%">
      <stop offset="0%" stop-color="${preset.auroraSkyTopHex}" stop-opacity="0.52"/>
      <stop offset="100%" stop-color="${preset.auroraSkyTopHex}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${preset.starCoreHex}" stop-opacity="0.95"/>
      <stop offset="40%" stop-color="${preset.starCoronaHex}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${preset.backgroundHex}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="coneGlow" x1="50%" y1="0%" x2="50%" y2="100%">
      <stop offset="0%" stop-color="${preset.foliagePalette[1]}" stop-opacity="0.48"/>
      <stop offset="55%" stop-color="${preset.foliagePalette[0]}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${preset.foliagePalette[2]}" stop-opacity="0.24"/>
    </linearGradient>
    <radialGradient id="ringField" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${preset.backgroundHex}" stop-opacity="0"/>
      <stop offset="26%" stop-color="${preset.backgroundHex}" stop-opacity="0.88"/>
      <stop offset="36%" stop-color="${preset.vortexPalette[0]}" stop-opacity="0.46"/>
      <stop offset="52%" stop-color="${preset.vortexPalette[1]}" stop-opacity="0.35"/>
      <stop offset="70%" stop-color="${preset.vortexPalette[2]}" stop-opacity="0.20"/>
      <stop offset="100%" stop-color="${preset.backgroundHex}" stop-opacity="0"/>
    </radialGradient>
    <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5"/>
    </filter>
    <filter id="auroraBlur" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="24"/>
    </filter>
    ${renderSvgSnowflakeSymbol()}
  </defs>
  <rect width="100%" height="100%" fill="url(#auroraSky)"/>
  <path d="M0,${auroraY1} Q${(width * 0.28).toFixed(1)},${(height * 0.08).toFixed(1)} ${(width * 0.56).toFixed(1)},${(height * 0.22).toFixed(1)} T${width},${(height * 0.14).toFixed(1)} L${width},${auroraY2} Q${(width * 0.62).toFixed(1)},${(height * 0.38).toFixed(1)} ${(width * 0.26).toFixed(1)},${(height * 0.26).toFixed(1)} T0,${auroraY2} Z" fill="url(#auroraRibbonA)" filter="url(#auroraBlur)"/>
  <rect width="100%" height="100%" fill="url(#treeContrastMask)"/>
  ${flakePlacements}
  <ellipse cx="${cx}" cy="${baseY + ringRy * 0.28}" rx="${ringRx * 1.42}" ry="${ringRy * 1.65}" fill="url(#ringField)"/>
  <ellipse cx="${cx}" cy="${baseY + ringRy * 0.24}" rx="${ringRx * 0.72}" ry="${ringRy * 0.72}" fill="none" stroke="${preset.vortexPalette[0]}" stroke-opacity="0.46" stroke-width="3" stroke-dasharray="3 9"/>
  <ellipse cx="${cx}" cy="${baseY + ringRy * 0.26}" rx="${ringRx * 0.92}" ry="${ringRy * 0.94}" fill="none" stroke="${preset.vortexPalette[1]}" stroke-opacity="0.38" stroke-width="2.5" stroke-dasharray="2 10"/>
  <ellipse cx="${cx}" cy="${baseY + ringRy * 0.28}" rx="${ringRx * 1.14}" ry="${ringRy * 1.18}" fill="none" stroke="${preset.vortexPalette[0]}" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="2 12"/>
  <polygon points="${cx},${starY} ${cx - coneHalfW},${baseY} ${cx + coneHalfW},${baseY}" fill="url(#coneGlow)" filter="url(#softBlur)"/>
  <path d="${ribbonSegments.join(" ")}" fill="none" stroke="${preset.ribbonHaloHex}" stroke-opacity="0.56" stroke-width="7" stroke-linecap="round" filter="url(#softBlur)"/>
  <path d="${ribbonSegments.join(" ")}" fill="none" stroke="${preset.ribbonCoreHex}" stroke-opacity="0.9" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 4"/>
  <circle cx="${cx}" cy="${starY}" r="${starOuter * 2.6}" fill="url(#starGlow)"/>
  <polygon points="${starPts.join(" ")}" fill="${preset.starCoreHex}"/>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
