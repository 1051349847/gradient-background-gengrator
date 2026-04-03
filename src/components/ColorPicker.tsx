'use client';

import { useState, useCallback } from 'react';
import { Palette, Sparkles, RefreshCw, ChevronRight, Check } from 'lucide-react';
import { ColorWheel } from './ColorWheel';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { 
  getBestColorRecommendation, 
  getAllHarmonyRecommendations, 
  formatHex, 
  isValidHex,
  ColorHarmony 
} from '@/lib/colorUtils';
import { cn } from '@/lib/utils';

type SelectionMode = 'free' | 'recommended';

interface ColorPickerProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

export function ColorPicker({ colors, onChange }: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [color1, setColor1] = useState(colors[0] || '#5135FF');
  const [color2, setColor2] = useState(colors[1] || '#FF5828');
  const [selectedHarmony, setSelectedHarmony] = useState<ColorHarmony>('complementary');

  const handleWheelChange = useCallback((newColor1: string, newColor2: string) => {
    setColor1(newColor1);
    setColor2(newColor2);
    updateColors(newColor1, newColor2);
  }, []);

  const updateColors = useCallback((c1: string, c2: string) => {
    const newColors = [...colors];
    newColors[0] = c1;
    newColors[1] = c2;
    onChange(newColors);
  }, [colors, onChange]);

  const handleColor1InputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (isValidHex(value)) {
      const formatted = formatHex(value);
      setColor1(formatted);
      if (mode === 'free') {
        updateColors(formatted, color2);
      }
    }
  }, [color2, mode, updateColors]);

  const handleColor2InputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (isValidHex(value)) {
      const formatted = formatHex(value);
      setColor2(formatted);
      if (mode === 'free') {
        updateColors(color1, formatted);
      }
    }
  }, [color1, mode, updateColors]);

  const handlePrimaryColorSelect = useCallback((color: string) => {
    setColor1(color);
    const recommended = getBestColorRecommendation(color);
    setColor2(recommended);
    updateColors(color, recommended);
  }, [updateColors]);

  const handleHarmonySelect = useCallback((harmony: ColorHarmony) => {
    setSelectedHarmony(harmony);
    const recommendations = getAllHarmonyRecommendations(color1);
    if (recommendations[harmony] && recommendations[harmony].length > 0) {
      const newColor2 = recommendations[harmony][0];
      setColor2(newColor2);
      updateColors(color1, newColor2);
    }
  }, [color1, updateColors]);

  const harmonyOptions: { value: ColorHarmony; label: string; description: string }[] = [
    { value: 'complementary', label: '互补色', description: '色轮上相对的颜色，高对比度' },
    { value: 'analogous', label: '类似色', description: '色轮上相邻的颜色，和谐自然' },
    { value: 'triadic', label: '三角色', description: '色轮上等距分布的三种颜色' },
    { value: 'split-complementary', label: '分裂互补色', description: '互补色两侧的颜色' },
    { value: 'tetradic', label: '四角色', description: '色轮上两组互补色' },
  ];

  const recommendations = getAllHarmonyRecommendations(color1);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <Palette className="w-5 h-5 text-primary" />
        <h2 className="font-display font-semibold text-lg">色彩选择</h2>
      </div>

      <div className="flex gap-2">
        <Button
          variant={mode === 'free' ? 'default' : 'ghost'}
          onClick={() => setMode('free')}
          className="flex-1"
        >
          <Palette className="w-4 h-4 mr-2" />
          自由选择
        </Button>
        <Button
          variant={mode === 'recommended' ? 'default' : 'ghost'}
          onClick={() => {
            setMode('recommended');
            const recommended = getBestColorRecommendation(color1);
            setColor2(recommended);
            updateColors(color1, recommended);
          }}
          className="flex-1"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          推荐选择
        </Button>
      </div>

      <div className="flex justify-center">
        <ColorWheel
          color1={color1}
          color2={color2}
          onChange={mode === 'free' ? handleWheelChange : (c1) => handlePrimaryColorSelect(c1)}
          disabled={mode === 'recommended'}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">颜色 1</label>
          <div className="flex gap-2">
            <div className="relative flex-shrink-0">
              <Input
                type="color"
                value={color1}
                onChange={(e) => {
                  if (mode === 'free') {
                    handleWheelChange(e.target.value, color2);
                  } else {
                    handlePrimaryColorSelect(e.target.value);
                  }
                }}
                className="w-12 h-12 p-1 rounded-xl cursor-pointer border-2 hover:border-primary transition-colors"
              />
            </div>
            <Input
              type="text"
              value={color1.toUpperCase()}
              onChange={handleColor1InputChange}
              className="font-mono text-sm tracking-wider uppercase"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">
            {mode === 'free' ? '颜色 2' : '推荐颜色'}
          </label>
          <div className="flex gap-2">
            <div className="relative flex-shrink-0">
              <Input
                type="color"
                value={color2}
                onChange={(e) => {
                  if (mode === 'free') {
                    handleWheelChange(color1, e.target.value);
                  }
                }}
                disabled={mode === 'recommended'}
                className={cn(
                  "w-12 h-12 p-1 rounded-xl cursor-pointer border-2 hover:border-primary transition-colors",
                  mode === 'recommended' && "opacity-50 pointer-events-none"
                )}
              />
            </div>
            <Input
              type="text"
              value={color2.toUpperCase()}
              onChange={handleColor2InputChange}
              disabled={mode === 'recommended'}
              className={cn(
                "font-mono text-sm tracking-wider uppercase",
                mode === 'recommended' && "opacity-50"
              )}
            />
          </div>
        </div>
      </div>

      {mode === 'recommended' && (
        <div className="space-y-4 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-sm">配色方案</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const recommended = getBestColorRecommendation(color1);
                setColor2(recommended);
                updateColors(color1, recommended);
              }}
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              重新推荐
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {harmonyOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleHarmonySelect(option.value)}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border transition-all text-left",
                  selectedHarmony === option.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/30"
                )}
              >
                <div className="flex gap-1">
                  <div
                    className="w-6 h-6 rounded-md"
                    style={{ backgroundColor: color1 }}
                  />
                  {recommendations[option.value]?.[0] && (
                    <div
                      className="w-6 h-6 rounded-md"
                      style={{ backgroundColor: recommendations[option.value][0] }}
                    />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{option.label}</span>
                    {selectedHarmony === option.value && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 rounded-xl bg-muted/30 border border-border">
        <div className="text-sm text-muted-foreground mb-3">当前渐变预览</div>
        <div
          className="w-full h-20 rounded-lg"
          style={{
            background: `linear-gradient(135deg, ${color1}, ${color2})`,
          }}
        />
      </div>
    </div>
  );
}
