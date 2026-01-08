'use client';

import { BrushConfig } from '@/types';

interface ToolbarProps {
  onUpload: (file: File) => void;
  brushConfig: BrushConfig;
  onBrushConfigChange: (config: BrushConfig) => void;
  onReset: () => void;
  onRepair: () => void;
  scale: number;
  onScaleChange: (scale: number) => void;
  hasImage: boolean;
  hasMask: boolean;
  isProcessing: boolean;
  canRepair: boolean;
}

export default function Toolbar({
  onUpload,
  brushConfig,
  onBrushConfigChange,
  onReset,
  onRepair,
  scale,
  onScaleChange,
  hasImage,
  hasMask,
  isProcessing,
  canRepair,
}: ToolbarProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 验证文件类型
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        alert('仅支持 JPG 和 PNG 格式的图片');
        return;
      }
      // 验证文件大小 (10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('图片大小不能超过 10MB');
        return;
      }
      onUpload(file);
    }
    // 清空 input 以便重复选择同一文件
    e.target.value = '';
  };

  const handleBrushSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onBrushConfigChange({
      ...brushConfig,
      size: parseInt(e.target.value),
    });
  };

  const handleToolChange = (type: 'brush' | 'eraser') => {
    onBrushConfigChange({
      ...brushConfig,
      type,
    });
  };

  const handleZoomIn = () => {
    onScaleChange(Math.min(scale + 0.25, 5));
  };

  const handleZoomOut = () => {
    onScaleChange(Math.max(scale - 0.25, 0.1));
  };

  const handleZoomReset = () => {
    onScaleChange(1);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <div className="flex flex-wrap items-center gap-4">
        {/* 上传/更换图片按钮 */}
        <div className="flex gap-2">
          <label className="tool-btn cursor-pointer">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{hasImage ? '更换图片' : '上传图片'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {/* 分隔线 */}
        <div className="h-8 w-px bg-gray-200" />

        {/* 画笔/橡皮擦切换 */}
        <div className="flex gap-2">
          <button
            className={`tool-btn ${brushConfig.type === 'brush' ? 'active' : ''}`}
            onClick={() => handleToolChange('brush')}
            disabled={!hasImage}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            <span>画笔</span>
          </button>
          <button
            className={`tool-btn ${brushConfig.type === 'eraser' ? 'active' : ''}`}
            onClick={() => handleToolChange('eraser')}
            disabled={!hasImage}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>橡皮擦</span>
          </button>
        </div>

        {/* 画笔大小 */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">大小:</span>
          <input
            type="range"
            min="5"
            max="100"
            value={brushConfig.size}
            onChange={handleBrushSizeChange}
            disabled={!hasImage}
            className="w-24"
          />
          <span className="text-sm text-gray-600 w-8">{brushConfig.size}px</span>
        </div>

        {/* 分隔线 */}
        <div className="h-8 w-px bg-gray-200" />

        {/* 缩放控制 */}
        <div className="flex items-center gap-2">
          <button
            className="tool-btn"
            onClick={handleZoomOut}
            disabled={!hasImage || scale <= 0.1}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <span className="text-sm text-gray-600 w-16 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            className="tool-btn"
            onClick={handleZoomIn}
            disabled={!hasImage || scale >= 5}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
          <button
            className="tool-btn"
            onClick={handleZoomReset}
            disabled={!hasImage}
          >
            <span className="text-xs">1:1</span>
          </button>
        </div>

        {/* 分隔线 */}
        <div className="h-8 w-px bg-gray-200" />

        {/* 重置和修复按钮 */}
        <div className="flex gap-2 ml-auto">
          <button
            className="tool-btn"
            onClick={onReset}
            disabled={!hasMask}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>重置</span>
          </button>
          <button
            className={`tool-btn ${hasImage && hasMask && canRepair ? 'bg-blue-500 text-white border-blue-500 hover:bg-blue-600' : ''}`}
            onClick={onRepair}
            disabled={!hasImage || !hasMask || isProcessing || !canRepair}
          >
            {isProcessing ? (
              <>
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>处理中...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span>AI 修复</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
