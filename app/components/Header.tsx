'use client';

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              AI 图片去杂物
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              使用 AI 技术快速删除图片中的路人、杂物等干扰元素
            </p>
          </div>
          <div className="hidden sm:block">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              MVP 版本
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
