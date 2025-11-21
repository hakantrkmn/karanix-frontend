'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import OperationListItem from '@/components/OperationListItem';
import { useOperations } from '@/hooks/useOperations';
import { useSidebar } from '@/lib/sidebar-context';

type FilterType = 'all' | 'today' | 'tomorrow';

export default function OperationsPage() {
    const [filter, setFilter] = useState<FilterType>('today');
    const { operations, loading } = useOperations(filter);
    const { toggleSidebar } = useSidebar();

    if (loading) {
        return (
            <div className="p-6">
                <div className="text-center">Loading...</div>
            </div>
        );
    }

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
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Operations</h1>
            </div>
            <div className="p-4 sm:p-6 flex-1 overflow-auto">

                <div className="mb-4 flex flex-wrap gap-2">
                    <button
                        onClick={() => setFilter('today')}
                        className={`px-3 sm:px-4 py-2 rounded-md text-sm sm:text-base ${filter === 'today'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        Today
                    </button>
                    <button
                        onClick={() => setFilter('tomorrow')}
                        className={`px-3 sm:px-4 py-2 rounded-md text-sm sm:text-base ${filter === 'tomorrow'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        Tomorrow
                    </button>
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-3 sm:px-4 py-2 rounded-md text-sm sm:text-base ${filter === 'all'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        All
                    </button>
                </div>

                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                    <ul className="divide-y divide-gray-200">
                        {operations.map((op) => (
                            <OperationListItem key={op._id} operation={op} />
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
