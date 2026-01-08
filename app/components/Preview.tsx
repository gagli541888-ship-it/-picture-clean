'use client';

import { useState } from 'react';

interface PreviewProps {
  originalImage: string | null;
  resultImage: string | null;
  onDownload: () => void;
}

export default function Preview({
  originalImage,
  resultImage,
  onDownload,
}: PreviewProps) {
  const [showOriginal, setShowOriginal] = useState(false);

  if (!resultImage) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">修复结果</h3>
        <div className="flex items-center gap-4">
          {/* 原图/结果切换 */}
          {originalImage && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showOriginal}
                onChange={(e) => setShowOriginal(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600">显示原图对比</span>
            </label>
          )}
          {/* 下载按钮 */}
          <button
            onClick={onDownload}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>下载结果</span>
          </button>
        </div>
      </div>

      {/* 图片预览区域 */}
      <div className="relative rounded-lg overflow-hidden bg-gray-100">
        {showOriginal && originalImage ? (
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <img
                src={originalImage}
                alt="原图"
                className="w-full h-auto object-contain max-h-[400px]"
              />
              <span className="absolute top-2 left-2 px-2 py-1 bg-black/50 text-white text-xs rounded">
                原图
              </span>
            </div>
            <div className="relative">
              <img
                src={resultImage}
                alt="修复结果"
                className="w-full h-auto object-contain max-h-[400px]"
              />
              <span className="absolute top-2 left-2 px-2 py-1 bg-blue-500 text-white text-xs rounded">
                修复后
              </span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <img
              src={resultImage}
              alt="修复结果"
              className="max-w-full h-auto object-contain max-h-[400px]"
            />
          </div>
        )}
      </div>
    </div>
  );
}
