'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { hexToHsv, hsvToHex, hexToRgb } from '@/lib/colorUtils';

interface ColorWheelProps {
  color1: string;
  color2: string;
  onChange: (color1: string, color2: string) => void;
  size?: number;
  disabled?: boolean;
}

export function ColorWheel({ color1, color2, onChange, size = 280, disabled = false }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeMarker, setActiveMarker] = useState<1 | 2 | null>(null);
  const centerRef = useRef({ x: 0, y: 0, radius: 0 });

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 10;

    centerRef.current = { x: centerX, y: centerY, radius };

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

    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
  }, []);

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

  const drawMarkers = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawWheel();

    const pos1 = getPositionFromColor(color1);
    const pos2 = getPositionFromColor(color2);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(pos1.x, pos1.y);
    ctx.lineTo(pos2.x, pos2.y);
    ctx.stroke();
    ctx.setLineDash([]);

    [
      { pos: pos1, color: color1, isActive: activeMarker === 1, label: '1' },
      { pos: pos2, color: color2, isActive: activeMarker === 2, label: '2' },
    ].forEach(({ pos, color, isActive, label }) => {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 18, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();
      ctx.strokeStyle = isActive ? '#EC4899' : 'rgba(0, 0, 0, 0.3)';
      ctx.lineWidth = isActive ? 3 : 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 12, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, pos.x, pos.y);
    });
  }, [color1, color2, activeMarker, drawWheel, getPositionFromColor]);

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
      setActiveMarker(dist1 < dist2 ? 1 : 2);
    } else {
      const newColor = getColorAtPosition(x, y);
      const pos1Dist = Math.sqrt((pos1.x - centerRef.current.x) ** 2 + (pos1.y - centerRef.current.y) ** 2);
      const pos2Dist = Math.sqrt((pos2.x - centerRef.current.x) ** 2 + (pos2.y - centerRef.current.y) ** 2);
      
      if (pos1Dist < pos2Dist) {
        onChange(newColor, color2);
        setActiveMarker(1);
      } else {
        onChange(color1, newColor);
        setActiveMarker(2);
      }
    }
  }, [disabled, color1, color2, getPositionFromColor, getColorAtPosition, onChange]);

  const handlePointerMove = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!activeMarker || disabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const newColor = getColorAtPosition(x, y);

    if (activeMarker === 1) {
      onChange(newColor, color2);
    } else {
      onChange(color1, newColor);
    }
  }, [activeMarker, disabled, color1, color2, getColorAtPosition, onChange]);

  const handlePointerUp = useCallback(() => {
    setActiveMarker(null);
  }, []);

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
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        className={`cursor-pointer rounded-full shadow-lg ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
      />
    </div>
  );
}
