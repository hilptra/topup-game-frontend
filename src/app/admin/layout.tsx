import { RequireAdmin } from '@/features/auth/components/auth-guard';
import { AdminShell } from '@/features/admin/components/admin-shell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAdmin>
      <AdminShell>{children}</AdminShell>
    </RequireAdmin>
  );
}
