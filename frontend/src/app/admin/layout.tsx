'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { Loader2 } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Initialiser à false pour éviter l'accès au persist pendant le SSR
  const [hydrated, setHydrated] = useState(false);

  // Attendre la restauration du store côté navigateur
  useEffect(() => {
    const persistApi = useAuthStore.persist;

    if (!persistApi) {
      setHydrated(true);
      return;
    }

    const unsub = persistApi.onFinishHydration(() => {
      setHydrated(true);
    });

    if (persistApi.hasHydrated()) {
      setHydrated(true);
    }

    return unsub;
  }, []);

  // Vérification des autorisations après hydratation
  useEffect(() => {
    if (!hydrated) return;

    const auth = useAuthStore.getState();
    const currentUser = auth.user;
    const authenticated = auth.isAuthenticated;

    console.log('ADMIN GUARD:', {
      hydrated,
      authenticated,
      role: currentUser?.role,
    });

    if (!authenticated || !currentUser) {
      router.replace('/login');
      return;
    }

    if (currentUser.role?.toLowerCase() !== 'admin') {
      router.replace('/my-map');
    }
  }, [hydrated, router]);

  const isAuthorized =
    hydrated &&
    isAuthenticated &&
    user?.role?.toLowerCase() === 'admin';

  // Afficher un chargement pendant la restauration ou la vérification
  if (!hydrated || !isAuthorized) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
      <AdminSidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader />

        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
