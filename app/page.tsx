'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import Header from './components/Header';
import Toolbar from './components/Toolbar';
import CanvasEditor from './components/CanvasEditor';
import Preview from './components/Preview';
import UsageCounter from './components/UsageCounter';
import { BrushConfig, RepairResponse } from '@/types';
import {
  fileToBase64,
  base64ToImage,
  generateBlackWhiteMask,
  downloadImage,
  validateImageSize,
} from '@/lib/imageUtils';
import {
  getRemainingCount,
  getMaxDailyCount,
  canUseToday,
  incrementCount,
} from '@/lib/rateLimit';

export default function Home() {
  // 图片状态
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);

  // UI 状态
  const [hasMask, setHasMask] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scale, setScale] = useState(1);
  const [brushConfig, setBrushConfig] = useState<BrushConfig>({
    size: 30,
    opacity: 0.5,
    type: 'brush',
  });

  // 使用次数状态
  const [remainingCount, setRemainingCount] = useState(3);

  // Canvas 引用
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // 初始化使用次数
  useEffect(() => {
    setRemainingCount(getRemainingCount());
  }, []);

  // 处理图片上传
  const handleUpload = useCallback(async (file: File) => {
    try {
      const base64 = await fileToBase64(file);
      const img = await base64ToImage(base64);

      // 验证图片尺寸
      const validation = validateImageSize(img.width, img.height);
      if (!validation.valid) {
        alert(validation.error);
        return;
      }

      setImage(img);
      setImageData(base64);
      setResultImage(null);
      setHasMask(false);
    } catch (error) {
      console.error('图片上传失败:', error);
      alert('图片上传失败，请重试');
    }
  }, []);

  // 重置 mask
  const handleReset = useCallback(() => {
    if (maskCanvasRef.current && image) {
      const ctx = maskCanvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, image.width, image.height);
      }
      setHasMask(false);
    }
  }, [image]);

  // AI 修复
  const handleRepair = useCallback(async () => {
    if (!image || !maskCanvasRef.current || !imageData) return;

    // 检查使用次数
    if (!canUseToday()) {
      alert('今日使用次数已达上限，请明日再试');
      return;
    }

    setIsProcessing(true);

    try {
      // 生成黑白 mask
      const maskData = generateBlackWhiteMask(
        maskCanvasRef.current,
        image.width,
        image.height
      );

      // 调用修复 API
      const response = await fetch('/api/repair', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageData,
          mask: maskData,
          width: image.width,
          height: image.height,
        }),
      });

      const result: RepairResponse = await response.json();

      if (result.success && result.result_image) {
        setResultImage(result.result_image);
        // 更新使用次数
        incrementCount();
        setRemainingCount(getRemainingCount());
      } else {
        alert(result.error || '修复失败，请重试');
      }
    } catch (error) {
      console.error('修复请求失败:', error);
      alert('网络错误，请检查网络连接后重试');
    } finally {
      setIsProcessing(false);
    }
  }, [image, imageData]);

  // 下载结果
  const handleDownload = useCallback(() => {
    if (resultImage) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      downloadImage(resultImage, `repaired_${timestamp}.png`);
    }
  }, [resultImage]);

  // mask 变化回调
  const handleMaskChange = useCallback((has: boolean) => {
    setHasMask(has);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {/* 使用次数显示 */}
          <div className="flex justify-end">
            <UsageCounter
              remainingCount={remainingCount}
              maxCount={getMaxDailyCount()}
            />
          </div>

          {/* 工具栏 */}
          <Toolbar
            onUpload={handleUpload}
            brushConfig={brushConfig}
            onBrushConfigChange={setBrushConfig}
            onReset={handleReset}
            onRepair={handleRepair}
            scale={scale}
            onScaleChange={setScale}
            hasImage={!!image}
            hasMask={hasMask}
            isProcessing={isProcessing}
            canRepair={canUseToday()}
          />

          {/* Canvas 编辑区域 */}
          <CanvasEditor
            image={image}
            brushConfig={brushConfig}
            scale={scale}
            onScaleChange={setScale}
            onMaskChange={handleMaskChange}
            maskCanvasRef={maskCanvasRef}
          />

          {/* 操作提示 */}
          {image && !hasMask && (
            <div className="text-center text-gray-500 text-sm">
              使用画笔涂抹需要删除的区域，然后点击「AI 修复」按钮
              <br />
              <span className="text-xs">按住空格键可拖动画布，使用鼠标滚轮可缩放</span>
            </div>
          )}

          {/* 修复结果预览 */}
          <Preview
            originalImage={imageData}
            resultImage={resultImage}
            onDownload={handleDownload}
          />
        </div>
      </main>

      {/* 页脚 */}
      <footer className="bg-white border-t border-gray-100 py-4">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          AI 图片去杂物 - 使用 AI 技术快速删除图片中的干扰元素
        </div>
      </footer>
    </div>
  );
}
