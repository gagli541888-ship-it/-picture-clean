# Product Specification: AI Image Cleanup Tool (Web)

---

## 1. Project Overview（项目概览）

**产品定位**  
一个基于 Web 的 AI 图片去瑕疵工具，允许用户通过画笔涂抹的方式，快速删除图片中的路人、杂物等干扰元素，并自动生成自然的修复结果。

**核心目标**  
- 用最少的操作完成图片去瑕疵  
- 降低专业修图门槛  
- 快速上线，用于验证真实用户需求  

**产品形态**  
- Web Application（无需安装 App）
- 单页应用（Single Page）

---

## 2. User Flow & UI Design（用户流程与界面设计）

### 2.1 页面结构（Single View）

页面为单一主视图，强调“所见即所得”的编辑体验。

页面区域划分如下：

1. Header  
   - 产品名称  
   - 简短说明  

2. Main Workspace  
   - 图片编辑画布（Canvas）  
   - 支持缩放、拖动查看细节  

3. Tool Bar  
   - 画笔工具（涂抹修复区域）  
   - 重置按钮  
   - AI 修复按钮  

4. Footer / Result Area  
   - 修复结果预览  
   - 下载按钮  
   - 今日剩余使用次数提示  

---

### 2.2 用户完整操作流程

1. 用户访问网页  
2. 上传本地图片（JPG / PNG）  
3. 图片渲染到 Canvas  
4. 用户使用画笔涂抹需要删除的区域  
5. 可放大 / 缩小画布以精细操作  
6. 点击「AI 修复」  
7. 系统生成黑白 mask 图  
8. 后端调用 AI Inpainting 服务  
9. 返回修复后的图片  
10. 用户预览并下载结果  

---

## 3. System Architecture（系统架构）

### 3.1 架构概览

- 前端：负责图片编辑、mask 生成、结果展示  
- 后端 API：负责请求校验与转发  
- AI 推理服务：负责图片 Inpainting 修复  

Browser (Canvas)
→ Next.js API
→ GPU AI Inpainting Server
→ Result Image

yaml
复制代码

---

## 4. Tech Stack（技术栈）

### 4.1 Frontend
- Next.js (React)
- HTML5 Canvas
- Tailwind CSS
- LocalStorage（使用次数记录）

### 4.2 Backend API
- Next.js API Routes
- Node.js
- Base64 / PNG 图片数据处理

### 4.3 AI Inference Service
- Stable Diffusion Inpainting
- GPU 云服务器部署
  - RunPod / Lambda Labs 或同类服务
- REST API 形式调用

### 4.4 Deployment
- Web & API：Vercel
- AI 推理服务：独立 GPU Server

---

## 5. Core Functional Logic（核心功能逻辑）

### 5.1 图片修复主流程

Upload Image
→ Render to Canvas

Paint Mask
→ Generate black/white mask

Click "Repair":

Check daily usage limit

Send image + mask to backend

Backend forwards request to AI server

Receive repaired image

Return result to frontend

Update usage count

yaml
复制代码

---

### 5.2 Usage Limitation Strategy（使用次数限制）

**MVP 策略**
- 不引入用户账号系统
- 轻量级限制方式

限制规则：
- 每个用户每天最多 3 次修复

实现方式：
- 前端：LocalStorage
- 后端：IP 校验兜底

LocalStorage Key:
repair_count_YYYYMMDD

Max Count:
3

yaml
复制代码

---

## 6. Data Structure（数据结构设计）

### 6.1 Frontend → Backend Request

```json
{
  "image": "base64_encoded_image",
  "mask": "base64_encoded_mask",
  "width": 1024,
  "height": 768
}
6.2 AI Service Response
json
复制代码
{
  "result_image": "base64_encoded_image"
}
7. Project File Structure（项目文件结构）
bash
复制代码
/app
  /page.tsx                # 主页面
  /components
    CanvasEditor.tsx       # Canvas 编辑 & mask 生成
    Toolbar.tsx            # 工具栏
    Preview.tsx            # 修复结果预览
  /api
    /repair
      route.ts             # 修复 API
/public
  /icons
/lib
  aiClient.ts              # AI 服务请求封装
  rateLimit.ts             # 使用次数限制逻辑
8. Implementation Steps（开发步骤）
Step 1：项目初始化
创建 Next.js 项目

页面基础布局

Step 2：图片编辑能力
图片上传

Canvas 渲染

画笔涂抹

mask 生成

缩放与拖动

Step 3：后端 API
接收 image + mask

使用次数校验

转发 AI 请求

返回修复结果

Step 4：AI Inpainting 服务
部署 Stable Diffusion Inpainting

固定推理参数

提供稳定 REST API

Step 5：限制与统计
LocalStorage 次数限制

IP 校验兜底

基础调用统计

Step 6：部署与验证
部署到 Vercel

观察真实用户使用行为

9. Out of Scope（非 MVP 范围）
用户账号系统

图片历史记录

批量处理

商业支付

明确宣传去水印功能

10. Success Metrics（验证指标）
日均修复请求数

单用户重复使用率

修复后下载比例
