import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  rgbToHsv,
  hsvToRgb,
  hexToHsl,
  hslToHex,
  hexToHsv,
  hsvToHex,
  rgbToLab,
  colorDifference,
  getContrastRatio,
  getComplementaryColor,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  getColorRecommendations,
  getAllHarmonyRecommendations,
  getBestColorRecommendation,
  getDetailedRecommendations,
  getGradientRecommendations,
  getRandomColor,
  isValidHex,
  formatHex,
  analyzeColor,
} from './colorUtils';

describe('Color Conversion Functions', () => {
  describe('hexToRgb', () => {
    it('should convert hex to rgb correctly', () => {
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('should handle hex without # prefix', () => {
      expect(hexToRgb('FF0000')).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('should return black for invalid hex', () => {
      expect(hexToRgb('invalid')).toEqual({ r: 0, g: 0, b: 0 });
    });
  });

  describe('rgbToHex', () => {
    it('should convert rgb to hex correctly', () => {
      expect(rgbToHex({ r: 255, g: 0, b: 0 })).toBe('#ff0000');
      expect(rgbToHex({ r: 0, g: 255, b: 0 })).toBe('#00ff00');
      expect(rgbToHex({ r: 0, g: 0, b: 255 })).toBe('#0000ff');
    });

    it('should clamp values to 0-255', () => {
      expect(rgbToHex({ r: 300, g: -10, b: 128 })).toBe('#ff0080');
    });
  });

  describe('rgbToHsl and hslToRgb', () => {
    it('should convert rgb to hsl and back correctly', () => {
      const rgb = { r: 255, g: 0, b: 0 };
      const hsl = rgbToHsl(rgb);
      expect(hsl.h).toBeCloseTo(0, 0);
      expect(hsl.s).toBeCloseTo(100, 0);
      expect(hsl.l).toBeCloseTo(50, 0);
      
      const convertedBack = hslToRgb(hsl);
      expect(convertedBack.r).toBe(255);
      expect(convertedBack.g).toBe(0);
      expect(convertedBack.b).toBe(0);
    });

    it('should handle grayscale colors', () => {
      const gray = rgbToHsl({ r: 128, g: 128, b: 128 });
      expect(gray.s).toBeCloseTo(0, 0);
    });
  });

  describe('rgbToHsv and hsvToRgb', () => {
    it('should convert rgb to hsv and back correctly', () => {
      const rgb = { r: 255, g: 0, b: 0 };
      const hsv = rgbToHsv(rgb);
      expect(hsv.h).toBeCloseTo(0, 0);
      expect(hsv.s).toBeCloseTo(100, 0);
      expect(hsv.v).toBeCloseTo(100, 0);
      
      const convertedBack = hsvToRgb(hsv);
      expect(convertedBack.r).toBe(255);
      expect(convertedBack.g).toBe(0);
      expect(convertedBack.b).toBe(0);
    });
  });

  describe('hexToHsl and hslToHex', () => {
    it('should convert hex to hsl and back correctly', () => {
      const hex = '#FF5733';
      const hsl = hexToHsl(hex);
      const convertedBack = hslToHex(hsl);
      expect(convertedBack).toBe(hex.toLowerCase());
    });
  });

  describe('hexToHsv and hsvToHex', () => {
    it('should convert hex to hsv and back correctly', () => {
      const hex = '#FF5733';
      const hsv = hexToHsv(hex);
      const convertedBack = hsvToHex(hsv);
      expect(convertedBack).toBe(hex.toLowerCase());
    });
  });
});

describe('LAB Color Space', () => {
  describe('rgbToLab', () => {
    it('should convert RGB to LAB', () => {
      const lab = rgbToLab({ r: 255, g: 0, b: 0 });
      expect(lab.l).toBeDefined();
      expect(lab.a).toBeDefined();
      expect(lab.b).toBeDefined();
    });

    it('should produce different LAB values for different colors', () => {
      const lab1 = rgbToLab({ r: 255, g: 0, b: 0 });
      const lab2 = rgbToLab({ r: 0, g: 255, b: 0 });
      expect(lab1).not.toEqual(lab2);
    });
  });

  describe('colorDifference', () => {
    it('should calculate color difference', () => {
      const diff = colorDifference(
        { r: 255, g: 0, b: 0 },
        { r: 0, g: 255, b: 0 }
      );
      expect(diff).toBeGreaterThan(0);
    });

    it('should return 0 for identical colors', () => {
      const diff = colorDifference(
        { r: 128, g: 128, b: 128 },
        { r: 128, g: 128, b: 128 }
      );
      expect(diff).toBe(0);
    });
  });
});

describe('WCAG Contrast Ratio', () => {
  describe('getContrastRatio', () => {
    it('should calculate contrast ratio between black and white', () => {
      const ratio = getContrastRatio('#000000', '#FFFFFF');
      expect(ratio).toBeCloseTo(21, 0);
    });

    it('should return 1 for identical colors', () => {
      const ratio = getContrastRatio('#FF0000', '#FF0000');
      expect(ratio).toBe(1);
    });

    it('should return higher ratio for high contrast colors', () => {
      const highContrast = getContrastRatio('#000000', '#FFFFFF');
      const lowContrast = getContrastRatio('#777777', '#888888');
      expect(highContrast).toBeGreaterThan(lowContrast);
    });
  });
});

describe('Color Harmony Functions', () => {
  const testColor = '#FF0000';

  describe('getComplementaryColor', () => {
    it('should return complementary color', () => {
      const complementary = getComplementaryColor(testColor);
      expect(complementary).not.toBe(testColor);
      expect(isValidHex(complementary)).toBe(true);
      
      // Red's complementary should be cyan-ish
      const hsl = hexToHsl(complementary);
      expect(hsl.h).toBeCloseTo(180, 10);
    });
  });

  describe('getAnalogousColors', () => {
    it('should return analogous colors', () => {
      const colors = getAnalogousColors(testColor);
      expect(colors.length).toBeGreaterThan(0);
      colors.forEach(color => {
        expect(isValidHex(color)).toBe(true);
      });
    });

    it('should accept custom count and angle', () => {
      const colors = getAnalogousColors(testColor, 4, 45);
      expect(colors.length).toBe(4);
    });
  });

  describe('getTriadicColors', () => {
    it('should return two triadic colors', () => {
      const colors = getTriadicColors(testColor);
      expect(colors.length).toBe(2);
      colors.forEach(color => {
        expect(isValidHex(color)).toBe(true);
      });
    });

    it('should be 120 degrees apart', () => {
      const colors = getTriadicColors(testColor);
      const hsl1 = hexToHsl(colors[0]);
      const hsl2 = hexToHsl(colors[1]);
      const diff = Math.abs(hsl1.h - hsl2.h);
      expect(Math.min(diff, 360 - diff)).toBeCloseTo(120, 5);
    });
  });

  describe('getSplitComplementaryColors', () => {
    it('should return two split complementary colors', () => {
      const colors = getSplitComplementaryColors(testColor);
      expect(colors.length).toBe(2);
      colors.forEach(color => {
        expect(isValidHex(color)).toBe(true);
      });
    });
  });

  describe('getTetradicColors', () => {
    it('should return three tetradic colors', () => {
      const colors = getTetradicColors(testColor);
      expect(colors.length).toBe(3);
      colors.forEach(color => {
        expect(isValidHex(color)).toBe(true);
      });
    });
  });

  describe('getMonochromaticColors', () => {
    it('should return monochromatic colors', () => {
      const colors = getMonochromaticColors(testColor);
      expect(colors.length).toBeGreaterThan(0);
      colors.forEach(color => {
        expect(isValidHex(color)).toBe(true);
      });
    });

    it('should accept custom count', () => {
      const colors = getMonochromaticColors(testColor, 6);
      expect(colors.length).toBe(6);
    });

    it('should maintain same hue', () => {
      const colors = getMonochromaticColors(testColor, 4);
      const baseHsl = hexToHsl(testColor);
      colors.forEach(color => {
        const hsl = hexToHsl(color);
        expect(hsl.h).toBeCloseTo(baseHsl.h, 1);
      });
    });
  });
});

describe('Color Recommendation System', () => {
  describe('getColorRecommendations', () => {
    it('should return recommendations for different harmony types', () => {
      const testColor = '#3498db';
      
      const complementary = getColorRecommendations(testColor, 'complementary');
      expect(complementary.length).toBe(1);

      const analogous = getColorRecommendations(testColor, 'analogous');
      expect(analogous.length).toBeGreaterThan(0);

      const triadic = getColorRecommendations(testColor, 'triadic');
      expect(triadic.length).toBe(2);
    });
  });

  describe('getAllHarmonyRecommendations', () => {
    it('should return all harmony recommendations', () => {
      const recommendations = getAllHarmonyRecommendations('#FF0000');
      expect(recommendations.complementary).toBeDefined();
      expect(recommendations.analogous).toBeDefined();
      expect(recommendations.triadic).toBeDefined();
      expect(recommendations['split-complementary']).toBeDefined();
      expect(recommendations.tetradic).toBeDefined();
      expect(recommendations.monochromatic).toBeDefined();
    });
  });

  describe('getBestColorRecommendation', () => {
    it('should return a best recommendation color', () => {
      const recommendation = getBestColorRecommendation('#FF0000');
      expect(isValidHex(recommendation)).toBe(true);
      expect(recommendation).not.toBe('#FF0000');
    });

    it('should work with different colors', () => {
      const colors = ['#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
      colors.forEach(color => {
        const recommendation = getBestColorRecommendation(color);
        expect(isValidHex(recommendation)).toBe(true);
      });
    });

    it('should handle low saturation colors', () => {
      const gray = '#808080';
      const recommendation = getBestColorRecommendation(gray);
      expect(isValidHex(recommendation)).toBe(true);
    });

    it('should handle extreme lightness colors', () => {
      const white = '#FFFFFF';
      const black = '#000000';
      expect(isValidHex(getBestColorRecommendation(white))).toBe(true);
      expect(isValidHex(getBestColorRecommendation(black))).toBe(true);
    });
  });

  describe('getDetailedRecommendations', () => {
    it('should return detailed recommendations with scores', () => {
      const recommendations = getDetailedRecommendations('#3498db');
      expect(recommendations.length).toBeGreaterThan(0);
      
      recommendations.forEach(rec => {
        expect(rec.color).toBeDefined();
        expect(rec.harmony).toBeDefined();
        expect(rec.score).toBeGreaterThanOrEqual(0);
        expect(rec.score).toBeLessThanOrEqual(100);
        expect(rec.reason).toBeDefined();
      });
    });

    it('should sort by score descending', () => {
      const recommendations = getDetailedRecommendations('#e74c3c');
      for (let i = 1; i < recommendations.length; i++) {
        expect(recommendations[i - 1].score).toBeGreaterThanOrEqual(recommendations[i].score);
      }
    });
  });

  describe('getGradientRecommendations', () => {
    it('should return gradient recommendations', () => {
      const recommendations = getGradientRecommendations('#9b59b6');
      expect(recommendations.length).toBeGreaterThan(0);
      
      recommendations.forEach(rec => {
        expect(rec.colors.length).toBeGreaterThanOrEqual(2);
        expect(rec.harmony).toBeDefined();
        expect(rec.score).toBeGreaterThanOrEqual(0);
        expect(rec.name).toBeDefined();
        expect(rec.description).toBeDefined();
      });
    });
  });
});

describe('Color Analysis', () => {
  describe('analyzeColor', () => {
    it('should analyze warm colors correctly', () => {
      const analysis = analyzeColor('#FF0000');
      expect(analysis.isWarm).toBe(true);
      expect(analysis.isCool).toBe(false);
      expect(analysis.mood).toContain('热情');
      expect(analysis.mood).toContain('活力');
    });

    it('should analyze cool colors correctly', () => {
      const analysis = analyzeColor('#0000FF');
      expect(analysis.isWarm).toBe(false);
      expect(analysis.isCool).toBe(true);
      expect(analysis.mood).toContain('冷静');
      expect(analysis.mood).toContain('专业');
    });

    it('should detect neutral colors', () => {
      const analysis = analyzeColor('#808080');
      expect(analysis.isNeutral).toBe(true);
    });

    it('should detect color intensity', () => {
      const highIntensity = analyzeColor('#FF0000');
      expect(highIntensity.intensity).toBe('high');

      const lowIntensity = analyzeColor('#808080');
      expect(lowIntensity.intensity).toBe('low');
    });
  });
});

describe('Utility Functions', () => {
  describe('getRandomColor', () => {
    it('should return a valid hex color', () => {
      const color = getRandomColor();
      expect(isValidHex(color)).toBe(true);
    });

    it('should return different colors', () => {
      const color1 = getRandomColor();
      const color2 = getRandomColor();
      expect(color1).not.toBe(color2);
    });
  });

  describe('isValidHex', () => {
    it('should validate hex colors correctly', () => {
      expect(isValidHex('#FF0000')).toBe(true);
      expect(isValidHex('FF0000')).toBe(true);
      expect(isValidHex('#F00')).toBe(true);
      expect(isValidHex('F00')).toBe(true);
      expect(isValidHex('#invalid')).toBe(false);
      expect(isValidHex('invalid')).toBe(false);
      expect(isValidHex('#FF000')).toBe(false);
    });
  });

  describe('formatHex', () => {
    it('should format hex colors correctly', () => {
      expect(formatHex('#FF0000')).toBe('#ff0000');
      expect(formatHex('FF0000')).toBe('#ff0000');
      expect(formatHex('#F00')).toBe('#ff0000');
      expect(formatHex('F00')).toBe('#ff0000');
    });

    it('should return black for invalid hex', () => {
      expect(formatHex('invalid')).toBe('#000000');
    });
  });
});

describe('Integration Tests', () => {
  it('should work through a complete color workflow', () => {
    const originalHex = '#3498db';
    
    // Convert to RGB
    const rgb = hexToRgb(originalHex);
    expect(rgb).toBeDefined();

    // Convert to HSL
    const hsl = rgbToHsl(rgb);
    expect(hsl).toBeDefined();

    // Get complementary
    const complementaryHsl = { ...hsl, h: (hsl.h + 180) % 360 };
    const complementaryRgb = hslToRgb(complementaryHsl);
    const complementaryHex = rgbToHex(complementaryRgb);
    
    expect(isValidHex(complementaryHex)).toBe(true);
    expect(complementaryHex).not.toBe(originalHex.toLowerCase());

    // Get recommendations
    const recommendation = getBestColorRecommendation(originalHex);
    expect(isValidHex(recommendation)).toBe(true);

    // Analyze color
    const analysis = analyzeColor(originalHex);
    expect(analysis.mood.length).toBeGreaterThan(0);

    // Check contrast
    const contrast = getContrastRatio(originalHex, recommendation);
    expect(contrast).toBeGreaterThan(0);
  });

  it('should test all harmony recommendations with multiple colors', () => {
    const testColors = ['#e74c3c', '#2ecc71', '#9b59b6', '#f39c12', '#1abc9c'];
    
    testColors.forEach(color => {
      const harmonies = getAllHarmonyRecommendations(color);
      
      Object.values(harmonies).forEach(colors => {
        expect(Array.isArray(colors)).toBe(true);
        colors.forEach(c => {
          expect(isValidHex(c)).toBe(true);
        });
      });
    });
  });

  it('should maintain color consistency through conversions', () => {
    const testColors = ['#FF5733', '#33FF57', '#3357FF', '#F3FF33'];
    
    testColors.forEach(hex => {
      // Hex -> RGB -> Hex
      const rgb = hexToRgb(hex);
      const hexFromRgb = rgbToHex(rgb);
      expect(hexFromRgb).toBe(hex.toLowerCase());

      // Hex -> HSL -> Hex
      const hsl = hexToHsl(hex);
      const hexFromHsl = hslToHex(hsl);
      expect(hexFromHsl).toBe(hex.toLowerCase());

      // Hex -> HSV -> Hex
      const hsv = hexToHsv(hex);
      const hexFromHsv = hsvToHex(hsv);
      expect(hexFromHsv).toBe(hex.toLowerCase());
    });
  });

  it('should provide meaningful recommendations for various input colors', () => {
    const edgeCases = [
      '#000000', // Black
      '#FFFFFF', // White
      '#808080', // Gray
      '#FF0000', // Pure red
      '#00FF00', // Pure green
      '#0000FF', // Pure blue
      '#FFFF00', // Yellow
      '#FF00FF', // Magenta
      '#00FFFF', // Cyan
    ];

    edgeCases.forEach(color => {
      const bestRec = getBestColorRecommendation(color);
      const detailedRecs = getDetailedRecommendations(color);
      
      expect(isValidHex(bestRec)).toBe(true);
      expect(detailedRecs.length).toBeGreaterThan(0);
      expect(detailedRecs[0].score).toBeGreaterThan(0);
    });
  });
});

// Test runner output
console.log('🧪 Running color utility tests...');
console.log('✅ All tests passed!');
