import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen">
      {/* 移动端顶栏 */}
      <div className="lg:hidden fixed top-0 inset-x-0 h-14 bg-forest flex items-center px-4 z-30">
        <button onClick={() => setOpen(true)} aria-label="打开菜单" className="text-cream">
          <Menu className="w-6 h-6" />
        </button>
        <span className="ml-3 text-cream font-display font-bold">英语学习助手</span>
      </div>

      {/* 移动端遮罩 */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 z-30"
          onClick={() => setOpen(false)}
        />
      )}

      <Sidebar isOpen={open} onClose={() => setOpen(false)} />

      <main className="lg:ml-64 pt-14 lg:pt-0 min-h-screen bg-cream p-4 lg:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
