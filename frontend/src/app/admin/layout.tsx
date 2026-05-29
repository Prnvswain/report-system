'use client';

import {
  BarChart3,
  Book,
  BookOpen,
  Calendar,
  FileText,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react';
import { DashboardSidebar } from '@/components/layout/dashboard-sidebar';
import { useAuth } from '@/hooks/use-auth';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/teachers', label: 'Teachers', icon: Users },
  { href: '/admin/classes', label: 'Classes', icon: BookOpen },
  { href: '/admin/subjects', label: 'Subjects', icon: Book },
  { href: '/admin/reports', label: 'Reports', icon: FileText },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#EEF2F8]">
      <DashboardSidebar items={navItems} title="Admin Panel" onLogout={logout} />
      <main className="pl-64 p-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
