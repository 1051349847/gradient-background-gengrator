'use client';

import { useState, useCallback, useMemo } from 'react';
import { Palette, Sparkles, RefreshCw, ChevronRight, Check, Info, Star, Zap, Award } from 'lucide-react';
import { ColorWheel } from './ColorWheel';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { 
  getBestColorRecommendation, 
  getAllHarmonyRecommendations, 
  getDetailedRecommendations,
  getGradientRecommendations,
  formatHex, 
  isValidHex,
  ColorHarmony,
  analyzeColor,
} from '@/lib/colorUtils';
import { cn } from '@/lib/utils';

type SelectionMode = 'free' | 'recommended';

interface ColorPickerProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

const harmonyOptions: { value: ColorHarmony; label: string; description: string; icon: React.ReactNode }[] = [
  { 
    value: 'complementary', 
    label: '互补色', 
    description: '色轮上相对的颜色，高对比度',
    icon: <Zap className="w-4 h-4" />
  },
  { 
    value: 'analogous', 
    label: '类似色', 
    description: '色轮上相邻的颜色，和谐自然',
    icon: <Palette className="w-4 h-4" />
  },
  { 
    value: 'triadic', 
    label: '三角色', 
    description: '色轮上等距分布的三种颜色',
    icon: <Star className="w-4 h-4" />
  },
  { 
    value: 'split-complementary', 
    label: '分裂互补色', 
    description: '互补色两侧的颜色，柔和对比',
    icon: <Sparkles className="w-4 h-4" />
  },
  { 
    value: 'tetradic', 
    label: '四角色', 
    description: '两组互补色，丰富多彩',
    icon: <Award className="w-4 h-4" />
  },
  { 
    value: 'monochromatic', 
    label: '单色系', 
    description: '同一色相的不同明度',
    icon: <Palette className="w-4 h-4" />
  },
];

export function ColorPicker({ colors, onChange }: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [color1, setColor1] = useState(colors[0] || '#5135FF');
  const [color2, setColor2] = useState(colors[1] || '#FF5828');
  const [selectedHarmony, setSelectedHarmony] = useState<ColorHarmony>('complementary');
  const [activeColor, setActiveColor] = useState<1 | 2>(1);
  const [showDetails, setShowDetails] = useState(false);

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

  const handleModeChange = useCallback((newMode: SelectionMode) => {
    setMode(newMode);
    if (newMode === 'recommended') {
      const recommended = getBestColorRecommendation(color1);
      setColor2(recommended);
      updateColors(color1, recommended);
    }
  }, [color1, updateColors]);

  const recommendations = useMemo(() => getAllHarmonyRecommendations(color1), [color1]);
  const detailedRecommendations = useMemo(() => getDetailedRecommendations(color1), [color1]);
  const gradientRecommendations = useMemo(() => getGradientRecommendations(color1), [color1]);
  const colorAnalysis = useMemo(() => analyzeColor(color1), [color1]);

  const bestRecommendation = detailedRecommendations[0];

  return (
    <div className="space-y-6">
      {/* 标题 */}
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <Palette className="w-5 h-5 text-primary" />
        <h2 className="font-semibold text-lg">色彩选择</h2>
      </div>

      {/* 模式切换 */}
      <div className="flex gap-2 p-1 bg-muted rounded-lg">
        <Button
          variant={mode === 'free' ? 'default' : 'ghost'}
          onClick={() => handleModeChange('free')}
          className="flex-1 transition-all duration-200"
          size="sm"
        >
          <Palette className="w-4 h-4 mr-2" />
          自由选择
        </Button>
        <Button
          variant={mode === 'recommended' ? 'default' : 'ghost'}
          onClick={() => handleModeChange('recommended')}
          className="flex-1 transition-all duration-200"
          size="sm"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          推荐选择
        </Button>
      </div>

      {/* 色轮 */}
      <div className="flex justify-center py-4">
        <ColorWheel
          color1={color1}
          color2={color2}
          onChange={mode === 'free' ? handleWheelChange : (c1) => handlePrimaryColorSelect(c1)}
          disabled={mode === 'recommended' && activeColor === 2}
          mode={mode}
          activeColor={activeColor}
          onActiveColorChange={setActiveColor}
          size={320}
        />
      </div>

      {/* 颜色输入 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            主色
          </label>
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
          <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color2 }} />
            {mode === 'free' ? '辅色' : '推荐色'}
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

      {/* 颜色分析 */}
      {mode === 'recommended' && (
        <div className="p-4 rounded-xl bg-gradient-to-br from-muted/50 to-muted/30 border border-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-sm flex items-center gap-2">
              <Info className="w-4 h-4 text-primary" />
              颜色分析
            </h3>
            <div className="flex gap-1">
              {colorAnalysis.mood.slice(0, 3).map((m, i) => (
                <span key={i} className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                  {m}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
            <div className="text-center p-2 bg-background/50 rounded-lg">
              <div className="font-medium text-foreground">
                {colorAnalysis.isWarm ? '暖色' : colorAnalysis.isCool ? '冷色' : '中性'}
              </div>
              <div>色温</div>
            </div>
            <div className="text-center p-2 bg-background/50 rounded-lg">
              <div className="font-medium text-foreground">
                {colorAnalysis.intensity === 'high' ? '高' : colorAnalysis.intensity === 'low' ? '低' : '中'}
              </div>
              <div>饱和度</div>
            </div>
            <div className="text-center p-2 bg-background/50 rounded-lg">
              <div className="font-medium text-foreground">
                {bestRecommendation?.score ?? 0}分
              </div>
              <div>和谐度</div>
            </div>
          </div>
        </div>
      )}

      {/* 推荐模式下的配色方案 */}
      {mode === 'recommended' && (
        <div className="space-y-4 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-sm">配色方案推荐</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const recommended = getBestColorRecommendation(color1);
                setColor2(recommended);
                updateColors(color1, recommended);
              }}
              className="h-8"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              重新推荐
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {harmonyOptions.map((option) => {
              const isSelected = selectedHarmony === option.value;
              const recColor = recommendations[option.value]?.[0];
              
              return (
                <button
                  key={option.value}
                  onClick={() => handleHarmonySelect(option.value)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                    isSelected
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border hover:border-primary/50 hover:bg-muted/30"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-lg transition-colors",
                    isSelected ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                  )}>
                    {option.icon}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <div
                      className="w-8 h-8 rounded-lg shadow-sm border border-black/5"
                      style={{ backgroundColor: color1 }}
                    />
                    {recColor && (
                      <div
                        className="w-8 h-8 rounded-lg shadow-sm border border-black/5"
                        style={{ backgroundColor: recColor }}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{option.label}</span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{option.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                </button>
              );
            })}
          </div>

          {/* 详细推荐 */}
          <div className="pt-2">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
            >
              {showDetails ? '隐藏' : '查看'}详细评分
              <ChevronRight className={cn("w-3 h-3 transition-transform", showDetails && "rotate-90")} />
            </button>
            
            {showDetails && (
              <div className="mt-3 space-y-2">
                {detailedRecommendations.slice(0, 4).map((rec, index) => (
                  <div 
                    key={rec.harmony}
                    className="flex items-center gap-3 p-2 rounded-lg bg-muted/30 text-sm"
                  >
                    <div className="flex gap-1">
                      <div className="w-6 h-6 rounded" style={{ backgroundColor: color1 }} />
                      <div className="w-6 h-6 rounded" style={{ backgroundColor: rec.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {harmonyOptions.find(o => o.value === rec.harmony)?.label}
                        </span>
                        <span className="text-xs text-muted-foreground">{rec.score}分</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{rec.reason}</p>
                    </div>
                    {index === 0 && (
                      <span className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded-full">
                        最佳
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 渐变预览 */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-muted/50 to-muted/30 border border-border">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-muted-foreground">渐变预览</span>
          <div className="flex gap-2">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color1 }} />
              <span>{color1.toUpperCase()}</span>
            </div>
            <span className="text-muted-foreground">→</span>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color2 }} />
              <span>{color2.toUpperCase()}</span>
            </div>
          </div>
        </div>
        <div
          className="w-full h-24 rounded-xl shadow-inner"
          style={{
            background: `linear-gradient(135deg, ${color1}, ${color2})`,
          }}
        />
        
        {/* 其他推荐渐变 */}
        {mode === 'recommended' && gradientRecommendations.length > 1 && (
          <div className="mt-4 pt-4 border-t border-border/50">
            <p className="text-xs text-muted-foreground mb-3">更多渐变推荐</p>
            <div className="grid grid-cols-4 gap-2">
              {gradientRecommendations.slice(1, 5).map((grad, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setColor2(grad.colors[1]);
                    updateColors(color1, grad.colors[1]);
                    setSelectedHarmony(grad.harmony);
                  }}
                  className="h-12 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                  style={{
                    background: `linear-gradient(135deg, ${grad.colors[0]}, ${grad.colors[1]})`,
                  }}
                  title={grad.name}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
