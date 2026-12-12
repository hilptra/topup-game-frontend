'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AUTH_ME_QUERY_KEY } from '@/components/providers/auth-provider';
import { authService } from '@/features/auth/services/auth.service';
import {
  profileService,
  type ChangePasswordPayload,
  type UpdateProfilePayload,
} from '@/features/auth/services/profile.service';

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => profileService.updateProfile(payload),
    onSuccess: (response) => {
      queryClient.setQueryData(AUTH_ME_QUERY_KEY, response.data.user);
      queryClient.invalidateQueries({ queryKey: AUTH_ME_QUERY_KEY });
    },
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => profileService.changePassword(payload),
    onSuccess: (response) => {
      queryClient.setQueryData(AUTH_ME_QUERY_KEY, response.data);
      queryClient.invalidateQueries({ queryKey: AUTH_ME_QUERY_KEY });
    },
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: () => authService.resendVerification(),
  });
}
