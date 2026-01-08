import { NextRequest, NextResponse } from 'next/server';
import { inpaint } from '@/lib/aiClient';
import { checkIPLimit, recordIPUsage } from '@/lib/rateLimit';
import { RepairRequest, RepairResponse } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // 获取客户端 IP
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ||
               request.headers.get('x-real-ip') ||
               'unknown';

    // IP 限制检查
    if (!checkIPLimit(ip)) {
      return NextResponse.json<RepairResponse>(
        {
          success: false,
          error: '今日使用次数已达上限，请明日再试',
        },
        { status: 429 }
      );
    }

    // 解析请求体
    const body: RepairRequest = await request.json();

    // 验证必需字段
    if (!body.image || !body.mask) {
      return NextResponse.json<RepairResponse>(
        {
          success: false,
          error: '缺少必需参数: image 或 mask',
        },
        { status: 400 }
      );
    }

    // 验证 Base64 格式
    if (!body.image.startsWith('data:image/')) {
      return NextResponse.json<RepairResponse>(
        {
          success: false,
          error: '图片格式无效',
        },
        { status: 400 }
      );
    }

    // 验证尺寸
    if (!body.width || !body.height || body.width > 4096 || body.height > 4096) {
      return NextResponse.json<RepairResponse>(
        {
          success: false,
          error: '图片尺寸无效或超出限制 (最大 4096x4096)',
        },
        { status: 400 }
      );
    }

    // 调用 AI 服务
    const result = await inpaint({
      image: body.image,
      mask: body.mask,
      width: body.width,
      height: body.height,
    });

    if (result.success) {
      // 记录 IP 使用
      recordIPUsage(ip);

      return NextResponse.json<RepairResponse>({
        success: true,
        result_image: result.result_image,
      });
    } else {
      return NextResponse.json<RepairResponse>(
        {
          success: false,
          error: result.error || 'AI 服务处理失败',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Repair API error:', error);

    return NextResponse.json<RepairResponse>(
      {
        success: false,
        error: '服务器内部错误，请稍后重试',
      },
      { status: 500 }
    );
  }
}
