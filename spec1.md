# Product Specification: AI Image Cleanup (Web)

## 1. Project Overview（项目概览）

**核心概念**：一个面向普通用户的在线 AI 图片去瑕疵工具，通过“框选/涂抹 + AI Inpainting”完成自然修复。

**核心价值**：无需修图经验，几步完成高质量图片修复（路人、杂物、皮肤瑕疵）。

**目标用户**：普通 C 端用户（旅行照、生活照、证件照的快速修复需求）。

---

## 2. User Flow & UI Design（交互与设计）

### 2.1 页面布局（Single Flow）

整体为**极简三页流**：Home → Editor → Result，降低学习成本，强调“立即可用”。

---

### 2.2 页面说明

#### **Home / Landing**
- 产品标题 + 一句话说明
- Before / After 示例对比
- CTA：**上传图片**
- 免费说明：**每天可免费修复 3 次**

---

#### **Editor（核心编辑页）**

**主画布（Canvas）**
- 显示原图
- 支持：滚轮缩放、拖拽平移
- 编辑方式：
  - 矩形框选
  - 画笔涂抹（橡皮擦式）

**工具栏（Tool Deck）**
- 画笔大小调节
- 撤销 / 重做
- 清空选区
- 主操作按钮：**开始修复**

---

#### **Result（结果页）**
- 修复后图片展示
- Before / After 切换
- 操作按钮：
  - **下载图片**
  - **继续编辑**
- 显示当日剩余免费次数

---

### 2.3 交互状态机（State Machine）

1. **Idle（空闲）**
   - Display：原图
   - Canvas：可编辑
   - Button：可点击

2. **Processing（修复中）**
   - Display：Loading / 进度提示
   - Canvas：只读
   - Button：禁用

3. **Completed（完成）**
   - Display：修复结果
   - Button：下载 / 继续编辑

---

## 3. Tech Stack（技术栈）

### 前端
- Framework：Next.js（App Router）
- Language：TypeScript
- UI：React + Tailwind CSS
- Canvas：HTML Canvas 或 Konva.js

### 后端（BFF）
- Next.js API Routes / Server Actions
- 图片上传、次数校验、AI 调用

### AI 能力
- 托管式 Inpainting API（如 Replicate / SDXL Inpainting）
- 输入：原图 + Mask
- 输出：修复图

### 存储 & 限流
- 对象存储：Vercel Blob（临时）
- 次数限制：Upstash Redis（IP / Fingerprint）

### 部署
- Vercel
- 无自建 GPU

---

## 4. Core Logic（核心逻辑）

### 4.1 免费次数规则
- 免费用户每天最多 **3 次**
- Key：IP 或 Fingerprint
- 超限后阻止 AI 调用
- 每日 23:59:59 自动重置

**逻辑示意**：
```
请求修复 → 校验次数 → 允许 → AI 修复 → 次数 +1
                     ↳ 超限 → 返回提示
```

---

### 4.2 AI 修复流程
```
上传原图
→ 从 Canvas 生成 Mask
→ 调用 Inpainting API
→ 返回修复结果
→ 跳转结果页
```

---

### 4.3 Mask 生成规范（强约束）
- 白色（255）：删除区域
- 黑色（0）：保留区域
- Mask 尺寸 = 原图尺寸
- 最大边限制（如 2048px）

---

## 5. Data Structure（数据结构）

### 修复请求（内部）
```json
{
  "imageUrl": "https://storage/xxx.png",
  "maskUrl": "https://storage/mask_xxx.png",
  "userKey": "hashed-ip-or-fingerprint",
  "createdAt": "timestamp"
}
```

### Redis Key
```
free_count:{userKey} = 0~3
TTL = 今日 23:59:59
```

---

## 6. File Structure（文件结构）
```
/app
  /page.tsx              # Home
  /editor/page.tsx       # Editor
  /result/page.tsx       # Result

/app/api
  /upload/route.ts       # 图片上传
  /repair/route.ts       # AI 修复
  /quota/route.ts        # 次数校验

/components
  ImageCanvas.tsx
  ToolBar.tsx
  ZoomController.tsx

/lib
  aiClient.ts
  redis.ts
  storage.ts

/styles
  globals.css
```

---

## 7. Implementation Steps（开发计划）

1. **初始化项目**：Next.js + Tailwind
2. **编辑能力**：Canvas 缩放 / 涂抹 / Mask
3. **AI 接入**：Inpainting API
4. **次数限制**：Redis 限流
5. **体验优化**：Loading / 错误提示 / 示例图
6. **上线监控**：Vercel 部署 + 成本监控

---

## 8. MVP Success Criteria（成功标准）
- 用户是否重复使用
- 修复效果是否自然可信
- 是否产生自发分享

