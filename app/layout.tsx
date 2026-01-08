import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI 图片去杂物 - 智能图片修复工具',
  description: '使用 AI 技术快速删除图片中的路人、杂物等干扰元素',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  )
}
