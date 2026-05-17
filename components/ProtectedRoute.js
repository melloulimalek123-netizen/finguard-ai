'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/context/AppContext';

export default function ProtectedRoute({ children }) {
  const { token, isLoading } = useAppContext();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isLoading && !token) {
      router.push('/');
    }
  }, [mounted, isLoading, token, router]);

  if (!mounted || isLoading || !token) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p className="text-gradient" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Chargement...</p>
      </div>
    );
  }

  return children;
}
