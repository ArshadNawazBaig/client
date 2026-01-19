'use client';

import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/custom/Sidebar';
import ProtectedRoute from '@/components/ProtectedRoute';

interface ClientLayoutProps {
  children: React.ReactNode;
}

export default function ClientLayout({ children }: ClientLayoutProps) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  return (
    <ProtectedRoute>
      <div className="h-full relative">
        {!isLoginPage && (
          <div className="hidden h-full md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 z-[80]">
            <Sidebar />
          </div>
        )}
        <main className={!isLoginPage ? "md:pl-72 h-full min-h-screen" : "h-full min-h-screen"}>
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
