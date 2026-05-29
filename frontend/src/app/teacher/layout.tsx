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
  { href: '/teacher/schedule', label: "Today's Report", icon: Calendar },
  { href: '/teacher/reports', label: 'My Reports', icon: FileText },
  { href: '/teacher/notifications', label: 'Notifications', icon: Bell },
  { href: '/teacher/profile', label: 'Profile', icon: User },
];

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#EEF2F8]">
      <DashboardSidebar items={navItems} title="Teacher Portal" onLogout={logout} />
      <main className="pl-64 p-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
