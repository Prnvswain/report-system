'use client';

import {
  Building2,
  DollarSign,
  FileText,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import { DashboardSidebar } from '@/components/layout/dashboard-sidebar';
import { useAuth } from '@/hooks/use-auth';

const navItems = [
  { href: '/super-admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/super-admin/schools', label: 'Schools', icon: Building2 },
  { href: '/super-admin/admins', label: 'Admins', icon: Users },
  { href: '/super-admin/teachers', label: 'Teachers', icon: Users },
  { href: '/super-admin/subscriptions', label: 'Subscriptions', icon: DollarSign },
  { href: '/super-admin/reports', label: 'Reports', icon: FileText },
];

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#EEF2F8]">
      <DashboardSidebar items={navItems} title="Super Admin" onLogout={logout} />
      <main className="pl-64 p-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
