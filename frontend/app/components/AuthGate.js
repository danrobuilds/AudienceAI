'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { isAuthenticated } from '../services/auth';

// Client-side route guard: keeps signed-in users out of the public pages
// and signed-out users out of the dashboard.
export default function AuthGate({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const isAuth = isAuthenticated();

    if ((pathname === '/signin' || pathname === '/') && isAuth) {
      router.replace('/dashboard');
    } else if (pathname.startsWith('/dashboard') && !isAuth) {
      router.replace('/signin');
    }
  }, [pathname, router]);

  return children;
}
