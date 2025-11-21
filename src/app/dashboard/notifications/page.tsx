'use client';

import { Bell, Check, Menu } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { useSidebar } from '@/lib/sidebar-context';

export default function NotificationsPage() {
    const { notifications, loading, markAsRead } = useNotifications();
    const { toggleSidebar } = useSidebar();

    if (loading) {
        return (
            <div className="p-6">
                <div className="text-center">Loading...</div>
            </div>
        );
    }

    const handleMarkAsRead = async (id: string) => {
        try {
            await markAsRead(id);
        } catch (err) {
            console.error('Failed to mark as read', err);
        }
    };

    return (
        <div className="h-full flex flex-col overflow-auto">
            <div className="p-3 sm:p-6 bg-white border-b flex items-center gap-3 sm:gap-4 flex-shrink-0">
                <button 
                    onClick={toggleSidebar}
                    className="lg:hidden p-2 hover:bg-gray-100 rounded-md flex-shrink-0"
                    aria-label="Open menu"
                >
                    <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Notifications</h1>
            </div>
            <div className="p-4 sm:p-6 flex-1 overflow-auto">
                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                    {notifications.length === 0 ? (
                        <div className="p-4 text-gray-500 text-center">No notifications</div>
                    ) : (
                        <ul className="divide-y divide-gray-200">
                            {notifications.map((notification) => (
                                <li
                                    key={notification._id}
                                    className={`hover:bg-gray-50 transition duration-150 ease-in-out ${notification.read ? 'bg-white' : 'bg-blue-50'}`}
                                >
                                    <div className="px-4 py-4 sm:px-6 flex items-center justify-between">
                                        <div className="flex items-center min-w-0 flex-1">
                                            <div
                                                className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${notification.type === 'alert' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}
                                            >
                                                <Bell className="h-5 w-5" />
                                            </div>
                                            <div className="ml-4 min-w-0 flex-1">
                                                <p className="text-sm font-medium text-gray-900 break-words">{notification.message}</p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(notification.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                        {!notification.read && (
                                            <button
                                                onClick={() => handleMarkAsRead(notification._id)}
                                                className="ml-4 bg-white p-1 rounded-full text-gray-400 hover:text-green-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 flex-shrink-0"
                                                title="Mark as read"
                                            >
                                                <Check className="h-5 w-5" />
                                            </button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
