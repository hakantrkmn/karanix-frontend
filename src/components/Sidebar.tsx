'use client';

import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { Map, List, Bell, LogOut, Settings, X } from 'lucide-react';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const { user, logout } = useAuth();

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}
            
            {/* Sidebar */}
            <div className={`
                fixed lg:static inset-y-0 left-0 z-50
                w-64 bg-white shadow-md
                transform transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                flex flex-col h-screen
            `}>
                <div className="p-6 border-b flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-indigo-600">Karanix</h1>
                        <p className="text-sm text-gray-500">Operations</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="lg:hidden p-2 hover:bg-gray-100 rounded-md"
                        aria-label="Close sidebar"
                    >
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                </div>
                
                <nav className="mt-6 flex-1 overflow-y-auto">
                    <Link 
                        href="/dashboard" 
                        onClick={onClose}
                        className="flex items-center px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                        <Map className="w-5 h-5 mr-3" />
                        Live Map
                    </Link>
                    <Link 
                        href="/dashboard/operations" 
                        onClick={onClose}
                        className="flex items-center px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                        <List className="w-5 h-5 mr-3" />
                        Operations
                    </Link>
                    <Link 
                        href="/dashboard/notifications" 
                        onClick={onClose}
                        className="flex items-center px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                        <Bell className="w-5 h-5 mr-3" />
                        Notifications
                    </Link>
                    <Link 
                        href="/dashboard/dev" 
                        onClick={onClose}
                        className="flex items-center px-6 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                        <Settings className="w-5 h-5 mr-3" />
                        Dev Tools
                    </Link>
                </nav>
                
                <div className="p-4 border-t">
                    <div className="flex items-center mb-4">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold flex-shrink-0">
                            {user?.username[0].toUpperCase()}
                        </div>
                        <div className="ml-3 min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">{user?.username}</p>
                            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                        </div>
                    </div>
                    <button 
                        onClick={logout} 
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md"
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                    </button>
                </div>
            </div>
        </>
    );
}

