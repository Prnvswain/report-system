'use client';

import {
  Building2,
  DollarSign,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import { DashboardSidebar } from '@/components/layout/dashboard-sidebar';
import { useAuth } from '@/hooks/use-auth';

const navItems = [
  { href: '/super-admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/super-admin/schools', label: 'Schools', icon: Building2 },
  { href: '/super-admin/admins', label: 'Admins', icon: Users },
  { href: '/super-admin/subscriptions', label: 'Subscriptions', icon: DollarSign },
];

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar items={navItems} title="Super Admin" onLogout={logout} />
      <main className="pl-64">{children}</main>
    </div>
  );
}
