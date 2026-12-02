export type PresetId = "douyin-rose-gold" | "midnight-amber" | "aurora-snow";

export type QualityTier = "high" | "balanced" | "lite";

export type ShowcaseSceneId =
  | "orbit"
  | "rose"
  | "castle"
  | "umbrella"
  | "heart";

export interface ShowcaseSceneMeta {
  id: ShowcaseSceneId;
  index: number;
  title: string;
  subtitle: string;
  badgeLabel: string;
  durationSeconds: number;
  backdrop?: "night";
  accentHex: string;
  secondaryHex: string;
}

const SHOWCASE_PLAY_SECONDS = 5;

export const SHOWCASE_SCENES: readonly ShowcaseSceneMeta[] = [
  {
    id: "orbit",
    index: 0,
    title: "星际轨道",
    subtitle: "银紫星环沿长轴舒展，光束穿过层层轨道",
    badgeLabel: "星轨",
    durationSeconds: SHOWCASE_PLAY_SECONDS,
    backdrop: "night",
    accentHex: "#7BE8FF",
    secondaryHex: "#EEF9FF",
  },
  {
    id: "rose",
    index: 1,
    title: "永生玫瑰",
    subtitle: "粉白玫瑰聚成一束，在细线展框中缓缓转动",
    badgeLabel: "玫瑰",
    durationSeconds: SHOWCASE_PLAY_SECONDS,
    backdrop: "night",
    accentHex: "#FF5C8A",
    secondaryHex: "#FFE4EC",
  },
  {
    id: "castle",
    index: 2,
    title: "星尘城堡",
    subtitle: "梦幻散景对焦成塔，白蓝流星绕尖顶盘旋飞升",
    badgeLabel: "城堡",
    durationSeconds: SHOWCASE_PLAY_SECONDS,
    backdrop: "night",
    accentHex: "#9BD8FF",
    secondaryHex: "#E9D5FF",
  },
  {
    id: "umbrella",
    index: 3,
    title: "浮梦花伞",
    subtitle: "云边珠链轻摇，八尾粉金灵鱼伴花伞乘云升空",
    badgeLabel: "花伞",
    durationSeconds: SHOWCASE_PLAY_SECONDS,
    accentHex: "#FF9EC7",
    secondaryHex: "#F3E8FF",
  },
  {
    id: "heart",
    index: 4,
    title: "心海流光",
    subtitle: "钻白立体心形搏动，薄纱流光汇入翻涌心海",
    badgeLabel: "心海",
    durationSeconds: SHOWCASE_PLAY_SECONDS,
    accentHex: "#FFFFFF",
    secondaryHex: "#FFD4EA",
  },
] as const;

export function isShowcaseSceneId(value: unknown): value is ShowcaseSceneId {
  return SHOWCASE_SCENES.some((scene) => scene.id === value);
}

export function getShowcaseSceneMeta(id: ShowcaseSceneId): ShowcaseSceneMeta {
  return SHOWCASE_SCENES.find((scene) => scene.id === id) ?? SHOWCASE_SCENES[0]!;
}

export interface QualityBudget {
  tier: QualityTier;
  foliageCount: number;
  ribbonCount: number;
  vortexCount: number;
  snowCount: number;
  starfieldCount: number;
  stagePointCount: number;
  maxDpr: number;
}

export interface TreeThemePreset {
  id: PresetId;
  name: string;
  description: string;
  isDefault: boolean;
  backgroundHex: string;
  auroraSkyTopHex: string;
  auroraSkyHorizonHex: string;
  auroraBandPrimaryHex: string;
  auroraBandSecondaryHex: string;
  auroraBandAccentHex: string;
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
    snowCount: 280,
    starfieldCount: 760,
    stagePointCount: 15000,
    maxDpr: 1.75,
  },
  balanced: {
    tier: "balanced",
    foliageCount: 8000,
    ribbonCount: 4800,
    vortexCount: 7000,
    snowCount: 170,
    starfieldCount: 420,
    stagePointCount: 9600,
    maxDpr: 1.4,
  },
  lite: {
    tier: "lite",
    foliageCount: 3600,
    ribbonCount: 2400,
    vortexCount: 3200,
    snowCount: 90,
    starfieldCount: 220,
    stagePointCount: 5200,
    maxDpr: 1.0,
  },
};

export const TREE_PRESETS: Record<PresetId, TreeThemePreset> = {
  "douyin-rose-gold": {
    id: "douyin-rose-gold",
    name: "原片樱粉流金",
    description: "极光夜空下的浅玫瑰粉与银白树身、粉白螺旋丝带与暖金漩涡星盘",
    isDefault: true,
    backgroundHex: "#132342",
    auroraSkyTopHex: "#122140",
    auroraSkyHorizonHex: "#234B61",
    auroraBandPrimaryHex: "#3CE8C5",
    auroraBandSecondaryHex: "#D978FF",
    auroraBandAccentHex: "#F7A8CE",
    headlineColor: "#FFF2F7",
    headlineGlowPrimary: "rgba(242, 155, 194, 0.52)",
    headlineGlowSecondary: "rgba(60, 232, 197, 0.24)",
    swatchColors: ["#F6A8C9", "#3CE8C5", "#F4BE62"],
    foliagePalette: ["#F3A7C6", "#F8EFF4", "#F4D69B"],
    ribbonCoreHex: "#FFF7FB",
    ribbonHaloHex: "#F19AC2",
    starCoreHex: "#FFFDF2",
    starCoronaHex: "#FFD56B",
    vortexPalette: ["#F4BC5E", "#FFE29E", "#EB9EC2"],
    snowPalette: ["#F7FCFF", "#FAD9E8"],
  },
  "midnight-amber": {
    id: "midnight-amber",
    name: "极夜流金琥珀",
    description: "翡绿暮紫极光映衬暖香槟金树身、流金丝带与琥珀同心星环",
    isDefault: false,
    backgroundHex: "#14223D",
    auroraSkyTopHex: "#13203A",
    auroraSkyHorizonHex: "#24475B",
    auroraBandPrimaryHex: "#43DC9C",
    auroraBandSecondaryHex: "#A47DFF",
    auroraBandAccentHex: "#FFD685",
    headlineColor: "#FFF7E8",
    headlineGlowPrimary: "rgba(245, 194, 107, 0.48)",
    headlineGlowSecondary: "rgba(67, 220, 156, 0.22)",
    swatchColors: ["#FFD88A", "#43DC9C", "#D98A36"],
    foliagePalette: ["#F7D794", "#FFF8EB", "#E5A952"],
    ribbonCoreHex: "#FFF9E6",
    ribbonHaloHex: "#F5C469",
    starCoreHex: "#FFFDF5",
    starCoronaHex: "#FFCA57",
    vortexPalette: ["#E89F3C", "#FFE08A", "#C97A3E"],
    snowPalette: ["#FFF9EC", "#DCEFFF"],
  },
  "aurora-snow": {
    id: "aurora-snow",
    name: "初雪极光银蓝",
    description: "冰川青绿极光搭配冰晶银蓝树身、月白流光丝带与冷银星盘",
    isDefault: false,
    backgroundHex: "#0F213D",
    auroraSkyTopHex: "#0E1F3B",
    auroraSkyHorizonHex: "#1F4F68",
    auroraBandPrimaryHex: "#4FF6DA",
    auroraBandSecondaryHex: "#67ACFF",
    auroraBandAccentHex: "#B79CFF",
    headlineColor: "#F2F9FF",
    headlineGlowPrimary: "rgba(143, 211, 255, 0.50)",
    headlineGlowSecondary: "rgba(79, 246, 218, 0.26)",
    swatchColors: ["#9AD8FF", "#4FF6DA", "#B79CFF"],
    foliagePalette: ["#A8DFFF", "#F4FAFF", "#C9B8FF"],
    ribbonCoreHex: "#F8FDFF",
    ribbonHaloHex: "#8FD3FF",
    starCoreHex: "#FFFFFF",
    starCoronaHex: "#9BE2FF",
    vortexPalette: ["#88D4F7", "#E6F6FF", "#B79CFF"],
    snowPalette: ["#F4FAFF", "#C2EBFF"],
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
