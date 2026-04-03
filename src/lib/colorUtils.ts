export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface HSV {
  h: number;
  s: number;
  v: number;
}

export interface LAB {
  l: number;
  a: number;
  b: number;
}

export type ColorHarmony = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic' | 'monochromatic';

export interface ColorRecommendation {
  color: string;
  harmony: ColorHarmony;
  score: number;
  reason: string;
}

export interface GradientRecommendation {
  colors: string[];
  harmony: ColorHarmony;
  score: number;
  name: string;
  description: string;
}

// ==================== 基础颜色转换函数 ====================

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

export function rgbToHsv(rgb: RGB): HSV {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const v = max;

  const d = max - min;
  s = max === 0 ? 0 : d / max;

  if (max !== min) {
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h: h * 360, s: s * 100, v: v * 100 };
}

export function hsvToRgb(hsv: HSV): RGB {
  const h = hsv.h / 360;
  const s = hsv.s / 100;
  const v = hsv.v / 100;

  let r, g, b;
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);

  switch (i % 6) {
    case 0:
      r = v;
      g = t;
      b = p;
      break;
    case 1:
      r = q;
      g = v;
      b = p;
      break;
    case 2:
      r = p;
      g = v;
      b = t;
      break;
    case 3:
      r = p;
      g = q;
      b = v;
      break;
    case 4:
      r = t;
      g = p;
      b = v;
      break;
    case 5:
      r = v;
      g = p;
      b = q;
      break;
    default:
      r = 0;
      g = 0;
      b = 0;
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

// RGB to XYZ conversion for LAB
function rgbToXyz(rgb: RGB): { x: number; y: number; z: number } {
  let r = rgb.r / 255;
  let g = rgb.g / 255;
  let b = rgb.b / 255;

  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;

  return {
    x: r * 0.4124564 + g * 0.3575761 + b * 0.1804375,
    y: r * 0.2126729 + g * 0.7151522 + b * 0.0721750,
    z: r * 0.0193339 + g * 0.1191920 + b * 0.9503041,
  };
}

// XYZ to LAB conversion
export function rgbToLab(rgb: RGB): LAB {
  const xyz = rgbToXyz(rgb);
  
  const xRef = 0.95047;
  const yRef = 1.00000;
  const zRef = 1.08883;

  const epsilon = 0.008856;
  const kappa = 903.3;

  const fx = xyz.x / xRef > epsilon ? Math.pow(xyz.x / xRef, 1 / 3) : (kappa * xyz.x / xRef + 16) / 116;
  const fy = xyz.y / yRef > epsilon ? Math.pow(xyz.y / yRef, 1 / 3) : (kappa * xyz.y / yRef + 16) / 116;
  const fz = xyz.z / zRef > epsilon ? Math.pow(xyz.z / zRef, 1 / 3) : (kappa * xyz.z / zRef + 16) / 116;

  return {
    l: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

// Calculate color difference using CIEDE2000 formula (simplified)
export function colorDifference(rgb1: RGB, rgb2: RGB): number {
  const lab1 = rgbToLab(rgb1);
  const lab2 = rgbToLab(rgb2);
  
  return Math.sqrt(
    Math.pow(lab1.l - lab2.l, 2) +
    Math.pow(lab1.a - lab2.a, 2) +
    Math.pow(lab1.b - lab2.b, 2)
  );
}

// Calculate WCAG contrast ratio
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  const lum1 = getLuminance(rgb1);
  const lum2 = getLuminance(rgb2);
  
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  
  return (brightest + 0.05) / (darkest + 0.05);
}

function getLuminance(rgb: RGB): number {
  const rsRGB = rgb.r / 255;
  const gsRGB = rgb.g / 255;
  const bsRGB = rgb.b / 255;
  
  const r = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const g = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const b = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);
  
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// ==================== 复合转换函数 ====================

export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

export function hexToHsv(hex: string): HSV {
  return rgbToHsv(hexToRgb(hex));
}

export function hsvToHex(hsv: HSV): string {
  return rgbToHex(hsvToRgb(hsv));
}

// ==================== 基础色彩和谐函数 ====================

export function getComplementaryColor(hex: string): string {
  const hsl = hexToHsl(hex);
  hsl.h = (hsl.h + 180) % 360;
  return hslToHex(hsl);
}

export function getAnalogousColors(hex: string, count: number = 2, angle: number = 30): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [];
  
  for (let i = 1; i <= Math.floor(count / 2); i++) {
    const hsl1 = { ...hsl, h: (hsl.h - angle * i + 360) % 360 };
    const hsl2 = { ...hsl, h: (hsl.h + angle * i) % 360 };
    colors.push(hslToHex(hsl1));
    colors.push(hslToHex(hsl2));
  }
  
  if (count % 2 !== 0) {
    const hsl1 = { ...hsl, h: (hsl.h + angle) % 360 };
    colors.push(hslToHex(hsl1));
  }
  
  return colors;
}

export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ ...hsl, h: (hsl.h + 120) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 240) % 360 }),
  ];
}

export function getSplitComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ ...hsl, h: (hsl.h + 150) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 210) % 360 }),
  ];
}

export function getTetradicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ ...hsl, h: (hsl.h + 90) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 180) % 360 }),
    hslToHex({ ...hsl, h: (hsl.h + 270) % 360 }),
  ];
}

export function getMonochromaticColors(hex: string, count: number = 4): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [];
  const lightnessStep = 100 / (count + 1);
  
  for (let i = 1; i <= count; i++) {
    const newLightness = Math.max(10, Math.min(90, lightnessStep * i));
    colors.push(hslToHex({ ...hsl, l: newLightness }));
  }
  
  return colors;
}

// ==================== 高级色彩评分算法 ====================

interface ColorScore {
  harmony: number;
  contrast: number;
  saturation: number;
  lightness: number;
  temperature: number;
  total: number;
}

function calculateColorScore(color1: string, color2: string): ColorScore {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  // 1. 和谐度评分 (基于色相差异)
  let harmonyScore = 0;
  const hueDiff = Math.abs(hsl1.h - hsl2.h);
  const normalizedHueDiff = Math.min(hueDiff, 360 - hueDiff);
  
  // 理想的色相差异
  const idealDiffs = [180, 120, 150, 30, 90]; // 互补、三角色、分裂互补、类似、四角色
  let minDiffPenalty = Infinity;
  
  for (const ideal of idealDiffs) {
    const diff = Math.abs(normalizedHueDiff - ideal);
    const penalty = Math.min(diff, 360 - diff);
    minDiffPenalty = Math.min(minDiffPenalty, penalty);
  }
  
  harmonyScore = Math.max(0, 100 - minDiffPenalty * 2);
  
  // 2. 对比度评分 (基于WCAG标准)
  const contrastRatio = getContrastRatio(color1, color2);
  let contrastScore = 0;
  if (contrastRatio >= 7) {
    contrastScore = 100; // AAA级
  } else if (contrastRatio >= 4.5) {
    contrastScore = 80; // AA级
  } else if (contrastRatio >= 3) {
    contrastScore = 60;
  } else {
    contrastScore = Math.max(0, contrastRatio * 20);
  }
  
  // 3. 饱和度平衡评分
  const avgSaturation = (hsl1.s + hsl2.s) / 2;
  const saturationDiff = Math.abs(hsl1.s - hsl2.s);
  
  let saturationScore = 0;
  if (avgSaturation >= 30 && avgSaturation <= 80) {
    saturationScore = 100;
  } else if (avgSaturation >= 20 && avgSaturation <= 90) {
    saturationScore = 70;
  } else {
    saturationScore = 40;
  }
  
  // 饱和度一致性奖励
  if (saturationDiff <= 20) {
    saturationScore += 20;
  } else if (saturationDiff <= 40) {
    saturationScore += 10;
  }
  
  saturationScore = Math.min(100, saturationScore);
  
  // 4. 明度对比评分
  const lightnessDiff = Math.abs(hsl1.l - hsl2.l);
  let lightnessScore = 0;
  if (lightnessDiff >= 20 && lightnessDiff <= 60) {
    lightnessScore = 100;
  } else if (lightnessDiff >= 10 && lightnessDiff <= 70) {
    lightnessScore = 70;
  } else {
    lightnessScore = 40;
  }
  
  // 5. 色温平衡评分
  const isWarm1 = hsl1.h >= 0 && hsl1.h <= 60 || hsl1.h >= 300 && hsl1.h <= 360;
  const isWarm2 = hsl2.h >= 0 && hsl2.h <= 60 || hsl2.h >= 300 && hsl2.h <= 360;
  const isCool1 = hsl1.h >= 120 && hsl1.h <= 240;
  const isCool2 = hsl2.h >= 120 && hsl2.h <= 240;
  
  let temperatureScore = 50;
  if ((isWarm1 && isCool2) || (isCool1 && isWarm2)) {
    temperatureScore = 100; // 冷暖对比
  } else if (isWarm1 === isWarm2) {
    temperatureScore = 70; // 同温和谐
  }
  
  // 计算总分 (加权平均)
  const total = 
    harmonyScore * 0.25 +
    contrastScore * 0.25 +
    saturationScore * 0.20 +
    lightnessScore * 0.20 +
    temperatureScore * 0.10;
  
  return {
    harmony: Math.round(harmonyScore),
    contrast: Math.round(contrastScore),
    saturation: Math.round(saturationScore),
    lightness: Math.round(lightnessScore),
    temperature: Math.round(temperatureScore),
    total: Math.round(total),
  };
}

// ==================== 推荐算法 ====================

export function getColorRecommendations(hex: string, harmony: ColorHarmony = 'complementary'): string[] {
  switch (harmony) {
    case 'complementary':
      return [getComplementaryColor(hex)];
    case 'analogous':
      return getAnalogousColors(hex);
    case 'triadic':
      return getTriadicColors(hex);
    case 'split-complementary':
      return getSplitComplementaryColors(hex);
    case 'tetradic':
      return getTetradicColors(hex);
    case 'monochromatic':
      return getMonochromaticColors(hex, 2);
    default:
      return [getComplementaryColor(hex)];
  }
}

export function getAllHarmonyRecommendations(hex: string): Record<ColorHarmony, string[]> {
  return {
    complementary: [getComplementaryColor(hex)],
    analogous: getAnalogousColors(hex),
    triadic: getTriadicColors(hex),
    'split-complementary': getSplitComplementaryColors(hex),
    tetradic: getTetradicColors(hex),
    monochromatic: getMonochromaticColors(hex, 2),
  };
}

export function getBestColorRecommendation(hex: string): string {
  const hsl = hexToHsl(hex);
  
  // 处理极端颜色
  if (hsl.s < 20) {
    // 低饱和度：推荐对比明度的同色系
    return hsl.s < 10 
      ? hslToHex({ ...hsl, l: hsl.l > 50 ? Math.max(10, hsl.l - 40) : Math.min(90, hsl.l + 40) })
      : getComplementaryColor(hex);
  }
  
  if (hsl.l < 20 || hsl.l > 80) {
    // 极端明度：推荐中等明度的互补色
    return hslToHex({ ...hsl, l: hsl.l < 50 ? Math.min(80, hsl.l + 40) : Math.max(20, hsl.l - 40) });
  }
  
  const recommendations = getAllHarmonyRecommendations(hex);
  
  // 使用新的评分系统
  const scores: { harmony: ColorHarmony; color: string; score: ColorScore }[] = [];
  
  for (const [harmony, colors] of Object.entries(recommendations)) {
    if (colors.length > 0) {
      const score = calculateColorScore(hex, colors[0]);
      scores.push({
        harmony: harmony as ColorHarmony,
        color: colors[0],
        score,
      });
    }
  }
  
  // 按总分排序
  scores.sort((a, b) => b.score.total - a.score.total);
  
  return scores[0]?.color || getComplementaryColor(hex);
}

export function getDetailedRecommendations(hex: string): ColorRecommendation[] {
  const recommendations: ColorRecommendation[] = [];
  const allHarmonies = getAllHarmonyRecommendations(hex);
  
  const harmonyNames: Record<ColorHarmony, string> = {
    complementary: '互补色',
    analogous: '类似色',
    triadic: '三角色',
    'split-complementary': '分裂互补色',
    tetradic: '四角色',
    monochromatic: '单色系',
  };
  
  for (const [harmony, colors] of Object.entries(allHarmonies)) {
    if (colors.length > 0) {
      const score = calculateColorScore(hex, colors[0]);
      recommendations.push({
        color: colors[0],
        harmony: harmony as ColorHarmony,
        score: score.total,
        reason: generateRecommendationReason(harmony as ColorHarmony, score),
      });
    }
  }
  
  // 按分数排序
  recommendations.sort((a, b) => b.score - a.score);
  
  return recommendations;
}

function generateRecommendationReason(harmony: ColorHarmony, score: ColorScore): string {
  const reasons: string[] = [];
  
  if (score.harmony >= 80) {
    reasons.push('色相和谐度极佳');
  } else if (score.harmony >= 60) {
    reasons.push('色相搭配良好');
  }
  
  if (score.contrast >= 80) {
    reasons.push('对比度优秀');
  } else if (score.contrast >= 60) {
    reasons.push('对比度适中');
  }
  
  if (score.saturation >= 80) {
    reasons.push('饱和度平衡');
  }
  
  if (score.lightness >= 80) {
    reasons.push('明度层次分明');
  }
  
  if (score.temperature >= 80) {
    reasons.push('冷暖对比鲜明');
  }
  
  return reasons.length > 0 ? reasons.join('，') : '经典配色方案';
}

// 获取渐变推荐
export function getGradientRecommendations(hex: string): GradientRecommendation[] {
  const recommendations: GradientRecommendation[] = [];
  const allHarmonies = getAllHarmonyRecommendations(hex);
  
  const harmonyInfo: Record<ColorHarmony, { name: string; description: string }> = {
    complementary: {
      name: '互补渐变',
      description: '高对比度，视觉冲击力强，适合强调重点',
    },
    analogous: {
      name: '类似色渐变',
      description: '柔和自然，过渡流畅，适合营造和谐氛围',
    },
    triadic: {
      name: '三角色渐变',
      description: '丰富平衡，充满活力，适合创意展示',
    },
    'split-complementary': {
      name: '分裂互补渐变',
      description: '对比强烈但柔和，适合现代设计',
    },
    tetradic: {
      name: '四角色渐变',
      description: '色彩丰富，层次分明，适合复杂场景',
    },
    monochromatic: {
      name: '单色渐变',
      description: '简约统一，专业感强，适合商务场景',
    },
  };
  
  for (const [harmony, colors] of Object.entries(allHarmonies)) {
    if (colors.length > 0) {
      const score = calculateColorScore(hex, colors[0]);
      const info = harmonyInfo[harmony as ColorHarmony];
      
      recommendations.push({
        colors: [hex, colors[0]],
        harmony: harmony as ColorHarmony,
        score: score.total,
        name: info.name,
        description: info.description,
      });
    }
  }
  
  // 添加多色渐变推荐
  const triadic = allHarmonies.triadic;
  if (triadic.length >= 2) {
    recommendations.push({
      colors: [hex, triadic[0], triadic[1]],
      harmony: 'triadic',
      score: 85,
      name: '三色渐变',
      description: '使用三角色创建丰富的多色渐变效果',
    });
  }
  
  // 按分数排序
  recommendations.sort((a, b) => b.score - a.score);
  
  return recommendations;
}

// ==================== 工具函数 ====================

export function getRandomColor(): string {
  const h = Math.floor(Math.random() * 360);
  const s = Math.floor(40 + Math.random() * 40);
  const l = Math.floor(35 + Math.random() * 30);
  return hslToHex({ h, s, l });
}

export function isValidHex(hex: string): boolean {
  return /^#?([a-f\d]{6}|[a-f\d]{3})$/i.test(hex);
}

export function formatHex(hex: string): string {
  let cleanHex = hex.replace('#', '');
  
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map(c => c + c).join('');
  }
  
  if (cleanHex.length !== 6) {
    return '#000000';
  }
  
  return '#' + cleanHex.toLowerCase();
}

// 分析颜色特征
export function analyzeColor(hex: string): {
  isWarm: boolean;
  isCool: boolean;
  isNeutral: boolean;
  intensity: 'low' | 'medium' | 'high';
  mood: string[];
} {
  const hsl = hexToHsl(hex);
  
  const isWarm = hsl.h >= 0 && hsl.h <= 60 || hsl.h >= 300 && hsl.h <= 360;
  const isCool = hsl.h >= 120 && hsl.h <= 240;
  const isNeutral = hsl.s < 15 || (hsl.h > 60 && hsl.h < 120 && hsl.s < 30);
  
  let intensity: 'low' | 'medium' | 'high' = 'medium';
  if (hsl.s >= 70 && hsl.l >= 40 && hsl.l <= 70) {
    intensity = 'high';
  } else if (hsl.s < 30 || hsl.l < 20 || hsl.l > 80) {
    intensity = 'low';
  }
  
  const mood: string[] = [];
  if (isWarm) {
    mood.push('热情', '活力');
  } else if (isCool) {
    mood.push('冷静', '专业');
  }
  
  if (intensity === 'high') {
    mood.push('鲜明', '醒目');
  } else if (intensity === 'low') {
    mood.push('柔和', '优雅');
  }
  
  if (hsl.l < 30) {
    mood.push('沉稳', '神秘');
  } else if (hsl.l > 70) {
    mood.push('清新', '明亮');
  }
  
  return { isWarm, isCool, isNeutral, intensity, mood };
}
