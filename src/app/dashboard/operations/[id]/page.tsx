'use client';

import { useState } from 'react';
import { Menu, Users, X } from 'lucide-react';
import MapComponent from '@/components/MapComponent';
import ManifestList from '@/components/ManifestList';
import { useOperationDetail } from '@/hooks/useOperationDetail';
import { useSidebar } from '@/lib/sidebar-context';
import { PickupPoint } from '@/types';

export default function OperationDetailPage() {
    const {
        operation,
        paxList,
        vehiclePosition,
        vehiclePaths,
        locations,
        loading,
        handleCheckIn,
    } = useOperationDetail();
    const { toggleSidebar } = useSidebar();
    const [manifestOpen, setManifestOpen] = useState(false);

    if (loading || !operation) {
        return <div className="p-6">Loading...</div>;
    }

    const pickupPoints: PickupPoint[] = paxList
        .filter((p) => p.pickup_point)
        .map((p) => ({
            ...p.pickup_point!,
            paxName: p.name,
        }));

    const onCheckIn = async (paxId: string) => {
        try {
            await handleCheckIn(paxId, vehiclePosition);
        } catch {
            alert('Check-in failed');
        }
    };

    return (
        <div className="h-full flex flex-col">
            <div className="p-3 sm:p-4 bg-white border-b flex-shrink-0">
                <div className="flex items-center gap-3 sm:gap-4 mb-2">
                    <button 
                        onClick={toggleSidebar}
                        className="lg:hidden p-2 hover:bg-gray-100 rounded-md flex-shrink-0"
                        aria-label="Open menu"
                    >
                        <Menu className="w-5 h-5 text-gray-600" />
                    </button>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-800 truncate flex-1">{operation.tour_name}</h1>
                    <button
                        onClick={() => setManifestOpen(!manifestOpen)}
                        className="lg:hidden p-2 hover:bg-gray-100 rounded-md flex-shrink-0 relative"
                        aria-label="Toggle manifest"
                    >
                        <Users className="w-5 h-5 text-gray-600" />
                        {paxList.filter(p => p.status !== 'checked_in').length > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                                {paxList.filter(p => p.status !== 'checked_in').length}
                            </span>
                        )}
                    </button>
                </div>
                <div className="flex flex-wrap gap-2 text-xs sm:text-sm text-gray-600">
                    <span>Code: {operation.code || 'N/A'}</span>
                    <span className="hidden sm:inline">|</span>
                    <span>Status: {operation.status}</span>
                    <span className="hidden sm:inline">|</span>
                    <span>Checked in: {operation.checked_in_count} / {operation.total_pax}</span>
                    {operation.vehicle_id && (
                        <>
                            <span className="hidden sm:inline">|</span>
                            <span>Vehicle ID: {operation.vehicle_id}</span>
                        </>
                    )}
                </div>
            </div>

            <div className="flex-1 flex flex-col lg:flex-row relative overflow-hidden">
                {/* Mobile Manifest Overlay */}
                {manifestOpen && (
                    <>
                        <div 
                            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
                            onClick={() => setManifestOpen(false)}
                        />
                        <div className={`
                            lg:hidden fixed inset-y-0 right-0 z-50
                            w-80 max-w-[85vw] bg-white shadow-xl
                            transform transition-transform duration-300 ease-in-out
                            ${manifestOpen ? 'translate-x-0' : 'translate-x-full'}
                            flex flex-col
                        `}>
                            <div className="p-4 border-b flex items-center justify-between">
                                <h2 className="text-lg font-semibold">Manifest</h2>
                                <button
                                    onClick={() => setManifestOpen(false)}
                                    className="p-2 hover:bg-gray-100 rounded-md"
                                    aria-label="Close manifest"
                                >
                                    <X className="w-5 h-5 text-gray-600" />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto">
                                <ManifestList paxList={paxList} onCheckIn={onCheckIn} isMobile={true} />
                            </div>
                        </div>
                    </>
                )}

                {/* Desktop Manifest Sidebar */}
                <div className="hidden lg:block w-1/3 xl:w-1/4 bg-white border-r overflow-hidden">
                    <ManifestList paxList={paxList} onCheckIn={onCheckIn} isMobile={false} />
                </div>

                {/* Map */}
                <div className="flex-1 relative min-h-0">
                    <MapComponent
                        locations={pickupPoints.length > 0 ? pickupPoints : locations}
                        vehicles={vehiclePosition ? [vehiclePosition] : []}
                        vehiclePaths={vehiclePaths}
                        operations={[operation]}
                    />
                </div>
            </div>
        </div>
    );
}

