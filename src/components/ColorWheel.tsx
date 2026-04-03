'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { hexToHsv, hsvToHex, hexToRgb } from '@/lib/colorUtils';

interface ColorWheelProps {
  color1: string;
  color2: string;
  onChange: (color1: string, color2: string) => void;
  size?: number;
  disabled?: boolean;
  mode?: 'free' | 'recommended';
  activeColor?: 1 | 2;
  onActiveColorChange?: (color: 1 | 2) => void;
}

export function ColorWheel({ 
  color1, 
  color2, 
  onChange, 
  size = 320, 
  disabled = false,
  mode = 'free',
  activeColor: controlledActiveColor,
  onActiveColorChange,
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [internalActiveMarker, setInternalActiveMarker] = useState<1 | 2 | null>(null);
  const [hoveredMarker, setHoveredMarker] = useState<1 | 2 | null>(null);
  const centerRef = useRef({ x: 0, y: 0, radius: 0 });

  const activeMarker = controlledActiveColor ?? internalActiveMarker;

  const setActiveMarker = useCallback((marker: 1 | 2 | null) => {
    setInternalActiveMarker(marker);
    if (marker && onActiveColorChange) {
      onActiveColorChange(marker);
    }
  }, [onActiveColorChange]);

  // 绘制色轮
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 15;

    centerRef.current = { x: centerX, y: centerY, radius };

    // 创建色轮图像数据
    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const dx = x - centerX;
        const dy = y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= radius) {
          const hue = (Math.atan2(dy, dx) * 180) / Math.PI + 180;
          const saturation = (distance / radius) * 100;
          const value = 100;

          const rgb = hexToRgb(hsvToHex({ h: hue, s: saturation, v: value }));
          const index = (y * width + x) * 4;
          data[index] = rgb.r;
          data[index + 1] = rgb.g;
          data[index + 2] = rgb.b;
          data[index + 3] = 255;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // 添加明度渐变（中心到边缘变亮）
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();

    // 绘制外圈边框
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.stroke();
  }, []);

  // 从位置获取颜色
  const getColorAtPosition = useCallback((x: number, y: number): string => {
    const { x: centerX, y: centerY, radius } = centerRef.current;
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const clampedDistance = Math.min(distance, radius);

    const hue = (Math.atan2(dy, dx) * 180) / Math.PI + 180;
    const saturation = (clampedDistance / radius) * 100;
    const value = 100;

    return hsvToHex({ h: hue, s: saturation, v: value });
  }, []);

  // 从颜色获取位置
  const getPositionFromColor = useCallback((color: string) => {
    const { x: centerX, y: centerY, radius } = centerRef.current;
    const hsv = hexToHsv(color);
    
    const angle = (hsv.h - 180) * (Math.PI / 180);
    const distance = (hsv.s / 100) * radius;
    
    return {
      x: centerX + Math.cos(angle) * distance,
      y: centerY + Math.sin(angle) * distance,
    };
  }, []);

  // 绘制标记点
  const drawMarkers = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawWheel();

    const pos1 = getPositionFromColor(color1);
    const pos2 = getPositionFromColor(color2);

    // 绘制连接线
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(pos1.x, pos1.y);
    ctx.lineTo(pos2.x, pos2.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // 绘制角度弧线（显示色相差异）
    const hsv1 = hexToHsv(color1);
    const hsv2 = hexToHsv(color2);
    const angle1 = (hsv1.h - 180) * (Math.PI / 180);
    const angle2 = (hsv2.h - 180) * (Math.PI / 180);
    
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.3)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerRef.current.x, centerRef.current.y, 30, angle1, angle2, angle2 < angle1);
    ctx.stroke();

    // 绘制标记点
    const markers = [
      { pos: pos1, color: color1, isActive: activeMarker === 1, isHovered: hoveredMarker === 1, label: '1' },
      { pos: pos2, color: color2, isActive: activeMarker === 2, isHovered: hoveredMarker === 2, label: '2' },
    ];

    markers.forEach(({ pos, color, isActive, isHovered, label }) => {
      const baseRadius = isActive ? 22 : 18;
      const hoverScale = isHovered ? 1.1 : 1;
      const radius = baseRadius * hoverScale;

      // 外圈光晕
      if (isActive || isHovered) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius + 6, 0, 2 * Math.PI);
        ctx.fillStyle = isActive ? 'rgba(236, 72, 153, 0.3)' : 'rgba(0, 0, 0, 0.1)';
        ctx.fill();
      }

      // 白色背景圆
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fill();
      ctx.strokeStyle = isActive ? '#EC4899' : 'rgba(0, 0, 0, 0.3)';
      ctx.lineWidth = isActive ? 3 : 2;
      ctx.stroke();

      // 颜色圆
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius - 6, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // 标签文字
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.font = `bold ${isActive ? 12 : 10}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, pos.x, pos.y);
    });
  }, [color1, color2, activeMarker, hoveredMarker, drawWheel, getPositionFromColor]);

  // 处理指针按下
  const handlePointerDown = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const pos1 = getPositionFromColor(color1);
    const pos2 = getPositionFromColor(color2);

    const dist1 = Math.sqrt((x - pos1.x) ** 2 + (y - pos1.y) ** 2);
    const dist2 = Math.sqrt((x - pos2.x) ** 2 + (y - pos2.y) ** 2);

    if (dist1 < 24 || dist2 < 24) {
      // 点击了已有标记点
      setActiveMarker(dist1 < dist2 ? 1 : 2);
    } else {
      // 点击了色轮其他位置
      const newColor = getColorAtPosition(x, y);
      
      if (mode === 'recommended') {
        // 推荐模式下，总是更新主色（颜色1）
        onChange(newColor, color2);
        setActiveMarker(1);
      } else {
        // 自由模式下，根据距离决定更新哪个颜色
        const { x: centerX, y: centerY } = centerRef.current;
        const pos1Dist = Math.sqrt((pos1.x - centerX) ** 2 + (pos1.y - centerY) ** 2);
        const pos2Dist = Math.sqrt((pos2.x - centerX) ** 2 + (pos2.y - centerY) ** 2);
        
        if (pos1Dist < pos2Dist) {
          onChange(newColor, color2);
          setActiveMarker(1);
        } else {
          onChange(color1, newColor);
          setActiveMarker(2);
        }
      }
    }
  }, [disabled, color1, color2, mode, getPositionFromColor, getColorAtPosition, onChange, setActiveMarker]);

  // 处理指针移动
  const handlePointerMove = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // 检查悬停状态
    const pos1 = getPositionFromColor(color1);
    const pos2 = getPositionFromColor(color2);
    const dist1 = Math.sqrt((x - pos1.x) ** 2 + (y - pos1.y) ** 2);
    const dist2 = Math.sqrt((x - pos2.x) ** 2 + (y - pos2.y) ** 2);

    if (dist1 < 24) {
      setHoveredMarker(1);
    } else if (dist2 < 24) {
      setHoveredMarker(2);
    } else {
      setHoveredMarker(null);
    }

    // 拖拽处理
    if (!activeMarker || disabled) return;

    const newColor = getColorAtPosition(x, y);

    if (activeMarker === 1) {
      onChange(newColor, color2);
    } else {
      onChange(color1, newColor);
    }
  }, [activeMarker, disabled, color1, color2, getPositionFromColor, getColorAtPosition, onChange]);

  // 处理指针释放
  const handlePointerUp = useCallback(() => {
    setActiveMarker(null);
  }, [setActiveMarker]);

  useEffect(() => {
    drawMarkers();
  }, [drawMarkers]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={() => {
          handlePointerUp();
          setHoveredMarker(null);
        }}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        className={`rounded-full shadow-lg transition-opacity duration-200 ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-xl'
        }`}
        style={{
          touchAction: 'none',
        }}
      />
      
      {/* 模式指示器 */}
      {mode === 'recommended' && (
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground text-xs px-3 py-1 rounded-full shadow-md">
          点击选择主色
        </div>
      )}
    </div>
  );
}
