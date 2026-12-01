export type PresetId = "douyin-rose-gold" | "midnight-amber" | "aurora-snow";

export type QualityTier = "high" | "balanced" | "lite";

export interface QualityBudget {
  tier: QualityTier;
  foliageCount: number;
  ribbonCount: number;
  vortexCount: number;
  snowCount: number;
  starfieldCount: number;
  maxDpr: number;
}

export interface TreeThemePreset {
  id: PresetId;
  name: string;
  description: string;
  isDefault: boolean;
  backgroundHex: string;
  headlineColor: string;
  headlineGlowPrimary: string;
  headlineGlowSecondary: string;
  swatchColors: [string, string, string];
  foliagePalette: [string, string, string];
  ribbonCoreHex: string;
  ribbonHaloHex: string;
  starCoreHex: string;
  starCoronaHex: string;
  vortexPalette: [string, string, string];
  snowPalette: [string, string];
}

export const QUALITY_BUDGETS: Record<QualityTier, QualityBudget> = {
  high: {
    tier: "high",
    foliageCount: 14000,
    ribbonCount: 7500,
    vortexCount: 13500,
    snowCount: 420,
    starfieldCount: 780,
    maxDpr: 2.0,
  },
  balanced: {
    tier: "balanced",
    foliageCount: 8000,
    ribbonCount: 4800,
    vortexCount: 7000,
    snowCount: 220,
    starfieldCount: 420,
    maxDpr: 1.5,
  },
  lite: {
    tier: "lite",
    foliageCount: 3600,
    ribbonCount: 2400,
    vortexCount: 3200,
    snowCount: 100,
    starfieldCount: 220,
    maxDpr: 1.0,
  },
};

export const TREE_PRESETS: Record<PresetId, TreeThemePreset> = {
  "douyin-rose-gold": {
    id: "douyin-rose-gold",
    name: "原片樱粉流金",
    description: "复刻原视频的浅玫瑰粉与银白树身、粉白螺旋丝带与暖金漩涡星盘",
    isDefault: true,
    backgroundHex: "#020105",
    headlineColor: "#FFF2F7",
    headlineGlowPrimary: "rgba(242, 155, 194, 0.52)",
    headlineGlowSecondary: "rgba(242, 155, 194, 0.22)",
    swatchColors: ["#F6A8C9", "#FFF3F8", "#F4BE62"],
    foliagePalette: ["#F3A7C6", "#F8EFF4", "#F4D69B"],
    ribbonCoreHex: "#FFF7FB",
    ribbonHaloHex: "#F19AC2",
    starCoreHex: "#FFFDF2",
    starCoronaHex: "#FFD56B",
    vortexPalette: ["#F4BC5E", "#FFE29E", "#EB9EC2"],
    snowPalette: ["#FFF8F0", "#FAD2E4"],
  },
  "midnight-amber": {
    id: "midnight-amber",
    name: "黑金琥珀星盘",
    description: "暖香槟金树身配流金丝带与深琥珀色同心星环",
    isDefault: false,
    backgroundHex: "#030204",
    headlineColor: "#FFF7E8",
    headlineGlowPrimary: "rgba(245, 194, 107, 0.48)",
    headlineGlowSecondary: "rgba(224, 150, 58, 0.22)",
    swatchColors: ["#FFD88A", "#FFF7E6", "#D98A36"],
    foliagePalette: ["#F7D794", "#FFF8EB", "#E5A952"],
    ribbonCoreHex: "#FFF9E6",
    ribbonHaloHex: "#F5C469",
    starCoreHex: "#FFFDF5",
    starCoronaHex: "#FFCA57",
    vortexPalette: ["#E89F3C", "#FFE08A", "#C97A3E"],
    snowPalette: ["#FFF7E6", "#F7D794"],
  },
  "aurora-snow": {
    id: "aurora-snow",
    name: "初雪极光银蓝",
    description: "冰晶银蓝树身配月白流光丝带与冷银极光星盘",
    isDefault: false,
    backgroundHex: "#010308",
    headlineColor: "#F2F9FF",
    headlineGlowPrimary: "rgba(143, 211, 255, 0.50)",
    headlineGlowSecondary: "rgba(183, 156, 255, 0.22)",
    swatchColors: ["#9AD8FF", "#F5FAFF", "#B79CFF"],
    foliagePalette: ["#A8DFFF", "#F4FAFF", "#C9B8FF"],
    ribbonCoreHex: "#F8FDFF",
    ribbonHaloHex: "#8FD3FF",
    starCoreHex: "#FFFFFF",
    starCoronaHex: "#9BE2FF",
    vortexPalette: ["#88D4F7", "#E6F6FF", "#B79CFF"],
    snowPalette: ["#F4FAFF", "#B8E6FF"],
  },
};

export const PRESET_LIST: TreeThemePreset[] = [
  TREE_PRESETS["douyin-rose-gold"],
  TREE_PRESETS["midnight-amber"],
  TREE_PRESETS["aurora-snow"],
];

export function isPresetId(value: unknown): value is PresetId {
  return (
    value === "douyin-rose-gold" ||
    value === "midnight-amber" ||
    value === "aurora-snow"
  );
}
