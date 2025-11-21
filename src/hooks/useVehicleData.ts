import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';
import api from '@/lib/api';
import { Location, Vehicle } from '@/types';

interface VehicleHistory {
    location: { lat: number; lng: number };
}

export function useVehicleData() {
    const [locations, setLocations] = useState<Location[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [vehiclePaths, setVehiclePaths] = useState<Record<string, { lat: number; lng: number }[]>>({});
    const [isConnected, setIsConnected] = useState(false);
    const fetchHistory = async (vehicleId: string) => {
        try {
            const res = await api.get<VehicleHistory[]>(`/vehicles/${vehicleId}/history`);
            const history = res.data.map((h) => h.location);
            setVehiclePaths(prev => ({
                ...prev,
                [vehicleId]: history.reverse()
            }));
        } catch (err) {
            console.error(`Failed to fetch history for ${vehicleId}`, err);
        }
    };
    useEffect(() => {
        const fetchLocations = async () => {
            try {
                const res = await api.get('/locations');
                setLocations(res.data);
            } catch (err) {
                console.error('Failed to fetch locations', err);
            }
        };

        void fetchLocations();

        const socket: Socket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');

        socket.on('connect', () => {
            console.log('Connected to WebSocket');
            setIsConnected(true);
        });

        socket.on('disconnect', () => {
            console.log('Disconnected from WebSocket');
            setIsConnected(false);
        });

        socket.on('vehicles', (data: Vehicle) => {
            const vehicleId = data.vehicle_id || data.vehicleId;
            if (!vehicleId) {
                console.warn('Received vehicle data without vehicle_id or vehicleId');
                return;
            }

            setVehicles((prev) => {
                const index = prev.findIndex((v) => (v.vehicle_id || v.vehicleId) === vehicleId);
                if (index > -1) {
                    const newArr = [...prev];
                    newArr[index] = data;
                    return newArr;
                }
                void fetchHistory(vehicleId);
                return [...prev, data];
            });

            setVehiclePaths((prev) => {
                const currentPath = prev[vehicleId] || [];
                const location = data.location || { lat: data.lat || 0, lng: data.lng || 0 };
                return {
                    ...prev,
                    [vehicleId]: [...currentPath, location],
                };
            });
        });

        return () => {
            socket.disconnect();
        };
    }, []);

  

    return { locations, vehicles, vehiclePaths, isConnected };
}
