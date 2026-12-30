import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { Toaster } from 'sonner';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login');
  const openAlerts = await prisma.alert.count({ where: { status: 'OPEN' } });

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar openAlerts={openAlerts} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader user={session} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 md:px-6 md:py-6">{children}</main>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
