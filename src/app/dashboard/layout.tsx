'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { SidebarProvider, useSidebar } from '@/lib/sidebar-context';

function DashboardContent({ children }: { children: React.ReactNode }) {
    const { isOpen, closeSidebar } = useSidebar();

    // Close sidebar when route changes on mobile
    useEffect(() => {
        const handleRouteChange = () => {
            if (window.innerWidth < 1024) {
                closeSidebar();
            }
        };
        // Listen to route changes
        window.addEventListener('popstate', handleRouteChange);
        return () => window.removeEventListener('popstate', handleRouteChange);
    }, [closeSidebar]);

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            <Sidebar isOpen={isOpen} onClose={closeSidebar} />
            <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
                {children}
            </div>
        </div>
    );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
    if (!user) return null;

    return (
        <SidebarProvider>
            <DashboardContent>{children}</DashboardContent>
        </SidebarProvider>
    );
}
