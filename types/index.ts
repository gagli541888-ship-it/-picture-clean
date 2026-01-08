// 图片修复请求参数
export interface RepairRequest {
  image: string;  // Base64 编码的原图
  mask: string;   // Base64 编码的 mask
  width: number;
  height: number;
}

// 图片修复响应
export interface RepairResponse {
  success: boolean;
  result_image?: string;  // Base64 编码的修复结果
  error?: string;
}

// 画笔配置
export interface BrushConfig {
  size: number;      // 画笔大小 5-100px
  opacity: number;   // 透明度 (mask 预览用)
  type: 'brush' | 'eraser';  // 画笔或橡皮擦
}

// 编辑器状态
export interface EditorState {
  image: HTMLImageElement | null;
  imageData: string | null;
  scale: number;
  offsetX: number;
  offsetY: number;
  isDrawing: boolean;
  isPanning: boolean;
}

// 使用次数记录
export interface UsageRecord {
  date: string;  // YYYYMMDD 格式
  count: number;
}
