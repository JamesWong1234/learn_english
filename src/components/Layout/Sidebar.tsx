import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  LayoutDashboard,
  Library,
  PlusCircle,
  Layers,
  HelpCircle,
  BarChart3,
  Lightbulb,
  Settings,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Home' },
  { to: '/library', icon: Library, label: '表达库' },
  { to: '/library/add', icon: PlusCircle, label: '添加表达' },
  { to: '/flashcard', icon: Layers, label: '闪卡复习' },
  { to: '/quiz', icon: HelpCircle, label: '测验中心' },
  { to: '/stats', icon: BarChart3, label: '学习统计' },
  { to: '/discover', icon: Lightbulb, label: '灵感推荐' },
  { to: '/settings', icon: Settings, label: '设置 · 备份' },
];

export default function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  return (
    <aside
      className={`fixed left-0 top-0 h-screen w-64 bg-cream-light border-r border-cream-dark flex flex-col z-40 transition-transform duration-300 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* App Title */}
      <div className="p-6 border-b border-cream-dark">
        <div className="flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-forest" />
          <h1 className="font-display text-2xl text-forest-dark font-bold">
            英语学习助手
          </h1>
          <button
            onClick={onClose}
            aria-label="关闭菜单"
            className="lg:hidden ml-auto text-slate hover:text-forest-dark"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-forest text-cream'
                  : 'text-forest-dark hover:bg-forest-light hover:text-cream'
              }`
            }
          >
            <motion.div
              className="flex items-center gap-3 w-full"
              whileHover={{ x: 4 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-body text-base">{item.label}</span>
            </motion.div>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
