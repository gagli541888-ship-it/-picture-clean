'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { BrushConfig } from '@/types';

interface CanvasEditorProps {
  image: HTMLImageElement | null;
  brushConfig: BrushConfig;
  scale: number;
  onScaleChange: (scale: number) => void;
  onMaskChange: (hasMask: boolean) => void;
  maskCanvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
}

export default function CanvasEditor({
  image,
  brushConfig,
  scale,
  onScaleChange,
  onMaskChange,
  maskCanvasRef,
}: CanvasEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageCanvasRef = useRef<HTMLCanvasElement>(null);

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null);
  const [spacePressed, setSpacePressed] = useState(false);

  // 绘制图片到 canvas
  const drawImage = useCallback(() => {
    if (!image || !imageCanvasRef.current) return;

    const canvas = imageCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = image.width;
    canvas.height = image.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0);
  }, [image]);

  // 初始化 mask canvas
  const initMaskCanvas = useCallback(() => {
    if (!image || !maskCanvasRef.current) return;

    const canvas = maskCanvasRef.current;
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    onMaskChange(false);
  }, [image, maskCanvasRef, onMaskChange]);

  // 当图片加载时初始化
  useEffect(() => {
    if (image) {
      drawImage();
      initMaskCanvas();
      // 重置缩放和偏移
      onScaleChange(1);
      setOffset({ x: 0, y: 0 });
    }
  }, [image, drawImage, initMaskCanvas, onScaleChange]);

  // 获取鼠标在 canvas 上的坐标
  const getCanvasCoordinates = (e: React.MouseEvent | MouseEvent) => {
    if (!containerRef.current || !image) return null;

    const rect = containerRef.current.getBoundingClientRect();
    const containerCenterX = rect.width / 2;
    const containerCenterY = rect.height / 2;

    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;

    const imageLeft = containerCenterX - scaledWidth / 2 + offset.x;
    const imageTop = containerCenterY - scaledHeight / 2 + offset.y;

    const x = (e.clientX - rect.left - imageLeft) / scale;
    const y = (e.clientY - rect.top - imageTop) / scale;

    return { x, y };
  };

  // 绘制到 mask canvas
  const drawOnMask = (x: number, y: number, isNewStroke: boolean = false) => {
    if (!maskCanvasRef.current || !image) return;

    const ctx = maskCanvasRef.current.getContext('2d');
    if (!ctx) return;

    const radius = brushConfig.size / 2;

    if (brushConfig.type === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; // 红色半透明预览
    }

    ctx.beginPath();

    if (lastPoint && !isNewStroke) {
      // 绘制线段连接上一点
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(x, y);
      ctx.lineWidth = brushConfig.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (brushConfig.type === 'eraser') {
        ctx.strokeStyle = 'rgba(0, 0, 0, 1)';
      } else {
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
      }
      ctx.stroke();
    }

    // 绘制圆点
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    setLastPoint({ x, y });
    onMaskChange(true);
  };

  // 鼠标事件处理
  const handleMouseDown = (e: React.MouseEvent) => {
    if (spacePressed) {
      setIsPanning(true);
      setLastPoint({ x: e.clientX, y: e.clientY });
      return;
    }

    if (!image) return;

    const coords = getCanvasCoordinates(e);
    if (!coords) return;

    // 检查是否在图片范围内
    if (coords.x >= 0 && coords.x < image.width && coords.y >= 0 && coords.y < image.height) {
      setIsDrawing(true);
      setLastPoint(null);
      drawOnMask(coords.x, coords.y, true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning && lastPoint) {
      const dx = e.clientX - lastPoint.x;
      const dy = e.clientY - lastPoint.y;
      setOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      setLastPoint({ x: e.clientX, y: e.clientY });
      return;
    }

    if (!isDrawing || !image) return;

    const coords = getCanvasCoordinates(e);
    if (!coords) return;

    // 检查是否在图片范围内
    if (coords.x >= 0 && coords.x < image.width && coords.y >= 0 && coords.y < image.height) {
      drawOnMask(coords.x, coords.y);
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    setIsPanning(false);
    setLastPoint(null);
  };

  const handleMouseLeave = () => {
    setIsDrawing(false);
    setIsPanning(false);
    setLastPoint(null);
  };

  // 滚轮缩放
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    const newScale = Math.max(0.1, Math.min(5, scale + delta));
    onScaleChange(newScale);
  };

  // 键盘事件 - 空格键拖动
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !spacePressed) {
        e.preventDefault();
        setSpacePressed(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [spacePressed]);

  // 计算 canvas 显示样式
  const getCanvasStyle = () => {
    if (!image) return {};

    const scaledWidth = image.width * scale;
    const scaledHeight = image.height * scale;

    return {
      width: `${scaledWidth}px`,
      height: `${scaledHeight}px`,
      transform: `translate(${offset.x}px, ${offset.y}px)`,
    };
  };

  return (
    <div
      ref={containerRef}
      className="canvas-container w-full h-[500px] rounded-xl overflow-hidden flex items-center justify-center"
      style={{ cursor: spacePressed ? 'grab' : (isPanning ? 'grabbing' : 'crosshair') }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onWheel={handleWheel}
    >
      {!image ? (
        <div className="text-gray-400 text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p>点击上方「上传图片」按钮选择图片</p>
          <p className="text-sm mt-2">支持 JPG、PNG 格式，最大 10MB</p>
        </div>
      ) : (
        <div className="relative" style={getCanvasStyle()}>
          <canvas
            ref={imageCanvasRef}
            className="canvas-layer"
            style={{ width: '100%', height: '100%' }}
          />
          <canvas
            ref={(el) => { maskCanvasRef.current = el; }}
            className="canvas-layer"
            style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
          />
        </div>
      )}
    </div>
  );
}
