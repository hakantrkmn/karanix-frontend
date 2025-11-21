'use client';

import MapComponent from '@/components/MapComponent';
import Header from '@/components/Header';
import { useVehicleData } from '@/hooks/useVehicleData';
import { useActiveOperations } from '@/hooks/useActiveOperations';

export default function DashboardPage() {
    const { vehicles, vehiclePaths, isConnected } = useVehicleData();
    const { pickupPoints, operations, isConnected: operationsConnected } = useActiveOperations();

    return (
        <div className="h-full flex flex-col">
            <Header 
                title="Live Operations"
                isConnected={isConnected}
                operationsConnected={operationsConnected}
                activeVehicles={vehicles.length}
                pickupPoints={pickupPoints.length}
            />
            <div className="flex-1 relative">
                <MapComponent 
                    locations={pickupPoints} 
                    vehicles={vehicles} 
                    vehiclePaths={vehiclePaths}
                    operations={operations}
                />
            </div>
        </div>
    );
}
