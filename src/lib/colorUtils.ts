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

export type ColorHarmony = 'complementary' | 'analogous' | 'triadic' | 'split-complementary' | 'tetradic';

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
  };
}

export function getBestColorRecommendation(hex: string): string {
  const hsl = hexToHsl(hex);
  
  if (hsl.s < 20) {
    return hsl.s < 10 
      ? hslToHex({ ...hsl, l: hsl.l > 50 ? Math.max(10, hsl.l - 40) : Math.min(90, hsl.l + 40) })
      : getComplementaryColor(hex);
  }
  
  if (hsl.l < 20 || hsl.l > 80) {
    return hslToHex({ ...hsl, l: hsl.l < 50 ? Math.min(80, hsl.l + 40) : Math.max(20, hsl.l - 40) });
  }
  
  const recommendations = getAllHarmonyRecommendations(hex);
  
  const scores = {
    complementary: scoreColorHarmony(hex, recommendations.complementary[0]),
    analogous: scoreColorHarmony(hex, recommendations.analogous[0]),
    triadic: scoreColorHarmony(hex, recommendations.triadic[0]),
    'split-complementary': scoreColorHarmony(hex, recommendations['split-complementary'][0]),
    tetradic: scoreColorHarmony(hex, recommendations.tetradic[0]),
  };
  
  let bestHarmony: ColorHarmony = 'complementary';
  let bestScore = 0;
  
  for (const [harmony, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestHarmony = harmony as ColorHarmony;
    }
  }
  
  return recommendations[bestHarmony][0];
}

function scoreColorHarmony(color1: string, color2: string): number {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  
  let score = 0;
  
  const hueDiff = Math.abs(hsl1.h - hsl2.h);
  const normalizedHueDiff = Math.min(hueDiff, 360 - hueDiff);
  
  if (normalizedHueDiff >= 170 && normalizedHueDiff <= 190) {
    score += 30;
  } else if (normalizedHueDiff >= 110 && normalizedHueDiff <= 130) {
    score += 25;
  } else if (normalizedHueDiff >= 20 && normalizedHueDiff <= 40) {
    score += 20;
  }
  
  const lightnessDiff = Math.abs(hsl1.l - hsl2.l);
  if (lightnessDiff >= 20 && lightnessDiff <= 60) {
    score += 25;
  }
  
  const saturationAvg = (hsl1.s + hsl2.s) / 2;
  if (saturationAvg >= 30 && saturationAvg <= 80) {
    score += 20;
  }
  
  const saturationDiff = Math.abs(hsl1.s - hsl2.s);
  if (saturationDiff <= 30) {
    score += 15;
  }
  
  return score;
}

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
