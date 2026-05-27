'use client';

import { DashboardHeader } from '@/components/layout/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuthStore } from '@/store/auth-store';

export default function TeacherProfilePage() {
  const user = useAuthStore((s) => s.user);

  return (
    <>
      <DashboardHeader title="Profile" />
      <div className="p-8">
        <Card>
          <CardContent className="flex items-center gap-6 p-8">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-2xl">{user?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-2xl font-bold">{user?.name}</h2>
              <p className="text-muted-foreground">{user?.email}</p>
              <p className="mt-2 text-sm">Role: {user?.role}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
