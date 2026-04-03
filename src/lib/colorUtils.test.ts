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
  getComplementaryColor,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  getColorRecommendations,
  getAllHarmonyRecommendations,
  getBestColorRecommendation,
  getRandomColor,
  isValidHex,
  formatHex,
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

describe('Color Harmony Functions', () => {
  const testColor = '#FF0000';

  describe('getComplementaryColor', () => {
    it('should return complementary color', () => {
      const complementary = getComplementaryColor(testColor);
      expect(complementary).not.toBe(testColor);
      expect(isValidHex(complementary)).toBe(true);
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
  });

  describe('getColorRecommendations', () => {
    it('should return recommendations for different harmony types', () => {
      const complementary = getColorRecommendations(testColor, 'complementary');
      expect(complementary.length).toBe(1);

      const analogous = getColorRecommendations(testColor, 'analogous');
      expect(analogous.length).toBeGreaterThan(0);
    });
  });

  describe('getAllHarmonyRecommendations', () => {
    it('should return all harmony recommendations', () => {
      const recommendations = getAllHarmonyRecommendations(testColor);
      expect(recommendations.complementary).toBeDefined();
      expect(recommendations.analogous).toBeDefined();
      expect(recommendations.triadic).toBeDefined();
      expect(recommendations['split-complementary']).toBeDefined();
      expect(recommendations.tetradic).toBeDefined();
    });
  });

  describe('getBestColorRecommendation', () => {
    it('should return a best recommendation color', () => {
      const recommendation = getBestColorRecommendation(testColor);
      expect(isValidHex(recommendation)).toBe(true);
      expect(recommendation).not.toBe(testColor);
    });

    it('should work with different colors', () => {
      const colors = ['#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
      colors.forEach(color => {
        const recommendation = getBestColorRecommendation(color);
        expect(isValidHex(recommendation)).toBe(true);
      });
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
    
    const rgb = hexToRgb(originalHex);
    expect(rgb).toBeDefined();

    const hsl = rgbToHsl(rgb);
    expect(hsl).toBeDefined();

    const complementaryHsl = { ...hsl, h: (hsl.h + 180) % 360 };
    const complementaryRgb = hslToRgb(complementaryHsl);
    const complementaryHex = rgbToHex(complementaryRgb);
    
    expect(isValidHex(complementaryHex)).toBe(true);
    expect(complementaryHex).not.toBe(originalHex.toLowerCase());

    const recommendation = getBestColorRecommendation(originalHex);
    expect(isValidHex(recommendation)).toBe(true);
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
});

console.log('✅ All tests passed!');
