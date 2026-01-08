// 图片处理工具函数

/**
 * 将文件转换为 Base64
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * 将 Base64 转换为 Image 对象
 */
export function base64ToImage(base64: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = base64;
  });
}

/**
 * 从 Canvas 生成黑白 Mask
 * @param maskCanvas 包含红色涂抹的 mask canvas
 * @param width 原图宽度
 * @param height 原图高度
 * @returns Base64 编码的黑白 mask (白色=需要修复区域)
 */
export function generateBlackWhiteMask(
  maskCanvas: HTMLCanvasElement,
  width: number,
  height: number
): string {
  const ctx = maskCanvas.getContext('2d');
  if (!ctx) throw new Error('无法获取 canvas context');

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // 创建黑白 mask
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = width;
  tempCanvas.height = height;
  const tempCtx = tempCanvas.getContext('2d');
  if (!tempCtx) throw new Error('无法创建临时 canvas');

  const maskData = tempCtx.createImageData(width, height);
  const maskPixels = maskData.data;

  for (let i = 0; i < data.length; i += 4) {
    // 检查是否有涂抹 (alpha > 0 表示有涂抹)
    const alpha = data[i + 3];
    const value = alpha > 0 ? 255 : 0;

    maskPixels[i] = value;     // R
    maskPixels[i + 1] = value; // G
    maskPixels[i + 2] = value; // B
    maskPixels[i + 3] = 255;   // A
  }

  tempCtx.putImageData(maskData, 0, 0);
  return tempCanvas.toDataURL('image/png');
}

/**
 * 下载图片
 */
export function downloadImage(base64: string, filename: string = 'repaired_image.png'): void {
  const link = document.createElement('a');
  link.href = base64;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * 验证图片尺寸
 */
export function validateImageSize(
  width: number,
  height: number,
  maxSize: number = 4096
): { valid: boolean; error?: string } {
  if (width > maxSize || height > maxSize) {
    return {
      valid: false,
      error: `图片尺寸不能超过 ${maxSize}x${maxSize} 像素`,
    };
  }
  if (width < 64 || height < 64) {
    return {
      valid: false,
      error: '图片尺寸不能小于 64x64 像素',
    };
  }
  return { valid: true };
}

/**
 * 压缩图片 (如果需要)
 */
export async function compressImage(
  image: HTMLImageElement,
  maxSize: number = 2048
): Promise<string> {
  const { width, height } = image;

  // 如果图片足够小，直接返回
  if (width <= maxSize && height <= maxSize) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法创建 canvas');
    ctx.drawImage(image, 0, 0);
    return canvas.toDataURL('image/png');
  }

  // 计算缩放比例
  const scale = Math.min(maxSize / width, maxSize / height);
  const newWidth = Math.floor(width * scale);
  const newHeight = Math.floor(height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = newWidth;
  canvas.height = newHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建 canvas');

  ctx.drawImage(image, 0, 0, newWidth, newHeight);
  return canvas.toDataURL('image/png');
}
