'use client';

import {
  Bell,
  Calendar,
  FileText,
  LayoutDashboard,
  User,
} from 'lucide-react';
import { DashboardSidebar } from '@/components/layout/dashboard-sidebar';
import { useAuth } from '@/hooks/use-auth';

const navItems = [
  { href: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/teacher/schedule', label: "Today's Schedule", icon: Calendar },
  { href: '/teacher/reports', label: "Today's Report", icon: FileText },
  { href: '/teacher/notifications', label: 'Notifications', icon: Bell },
  { href: '/teacher/profile', label: 'Profile', icon: User },
];

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar items={navItems} title="Teacher Portal" onLogout={logout} />
      <main className="pl-64">{children}</main>
    </div>
  );
}
