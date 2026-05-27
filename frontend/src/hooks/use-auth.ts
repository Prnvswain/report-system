'use client';

import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ROLE_ROUTES, type AuthUser, type LoginResponse } from '@trs/shared';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';

export function useAuth() {
  const router = useRouter();
  const { user, setUser, logout: clearUser } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      apiClient.post<LoginResponse>('/auth/login', data),
    onSuccess: (data) => {
      setUser(data.user);
      router.push(ROLE_ROUTES[data.user.role] || '/');
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      apiClient.post<LoginResponse>('/auth/register', data),
    onSuccess: (data) => {
      setUser(data.user);
      router.push(ROLE_ROUTES[data.user.role] || '/');
    },
  });

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      clearUser();
      router.push('/login');
    }
  };

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => apiClient.get<AuthUser>('/auth/me'),
    enabled: false,
  });

  return {
    user,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout,
    isLoading: loginMutation.isPending || registerMutation.isPending,
    error: loginMutation.error || registerMutation.error,
    fetchMe: meQuery.refetch,
  };
}
