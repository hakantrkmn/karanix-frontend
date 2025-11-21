'use client';

import { Menu } from 'lucide-react';
import { useSidebar } from '@/lib/sidebar-context';

interface HeaderProps {
    title: string;
    isConnected?: boolean;
    operationsConnected?: boolean;
    activeVehicles?: number;
    pickupPoints?: number;
}

export default function Header({ 
    title, 
    isConnected = false, 
    operationsConnected = false,
    activeVehicles = 0,
    pickupPoints = 0
}: HeaderProps) {
    const { toggleSidebar } = useSidebar();

    return (
        <div className="p-3 sm:p-4 bg-white border-b flex justify-between items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                <button 
                    onClick={toggleSidebar}
                    className="lg:hidden p-2 hover:bg-gray-100 rounded-md flex-shrink-0"
                    aria-label="Open menu"
                >
                    <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800 truncate">{title}</h2>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
                <div className="flex items-center">
                    <span className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full mr-1 sm:mr-2 flex-shrink-0 ${isConnected && operationsConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    <span className="text-xs sm:text-sm text-gray-600 hidden sm:inline">
                        {isConnected && operationsConnected ? 'Live' : 'Disconnected'}
                    </span>
                </div>
                <div className="flex items-center hidden md:flex">
                    <span className="text-xs sm:text-sm text-gray-600 font-medium whitespace-nowrap">
                        Vehicles: {activeVehicles}
                    </span>
                </div>
                <div className="flex items-center hidden lg:flex">
                    <span className="text-xs sm:text-sm text-gray-600 font-medium whitespace-nowrap">
                        Pickup Points: {pickupPoints}
                    </span>
                </div>
            </div>
        </div>
    );
}

