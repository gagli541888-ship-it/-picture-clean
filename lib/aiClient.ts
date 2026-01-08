// AI 服务请求封装
// Mock 模式: 开发阶段使用，返回模拟结果

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || '';
const AI_SERVICE_KEY = process.env.AI_SERVICE_KEY || '';
const AI_SERVICE_TIMEOUT = parseInt(process.env.AI_SERVICE_TIMEOUT || '60000');

export interface InpaintRequest {
  image: string;
  mask: string;
  width: number;
  height: number;
}

export interface InpaintResponse {
  success: boolean;
  result_image?: string;
  error?: string;
}

/**
 * 调用 AI Inpainting 服务
 * Mock 模式下返回原图并模拟延迟
 */
export async function inpaint(request: InpaintRequest): Promise<InpaintResponse> {
  if (MOCK_MODE) {
    return mockInpaint(request);
  }

  return realInpaint(request);
}

/**
 * Mock 模式实现
 */
async function mockInpaint(request: InpaintRequest): Promise<InpaintResponse> {
  // 模拟 AI 处理延迟 (2-4秒)
  const delay = 2000 + Math.random() * 2000;
  await new Promise(resolve => setTimeout(resolve, delay));

  // Mock 模式直接返回原图
  // 实际效果：用户能看到完整流程，但图片不会真正修复
  return {
    success: true,
    result_image: request.image,
  };
}

/**
 * 真实 AI 服务调用
 */
async function realInpaint(request: InpaintRequest): Promise<InpaintResponse> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), AI_SERVICE_TIMEOUT);

    const response = await fetch(AI_SERVICE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(AI_SERVICE_KEY && { 'Authorization': `Bearer ${AI_SERVICE_KEY}` }),
      },
      body: JSON.stringify({
        image: request.image,
        mask: request.mask,
        width: request.width,
        height: request.height,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`AI 服务响应错误: ${response.status}`);
    }

    const data = await response.json();

    if (data.result_image) {
      return {
        success: true,
        result_image: data.result_image,
      };
    } else {
      return {
        success: false,
        error: data.error || 'AI 服务返回无效结果',
      };
    }
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return {
          success: false,
          error: 'AI 服务请求超时，请稍后重试',
        };
      }
      return {
        success: false,
        error: `AI 服务请求失败: ${error.message}`,
      };
    }
    return {
      success: false,
      error: '未知错误',
    };
  }
}
