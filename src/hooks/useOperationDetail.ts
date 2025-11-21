import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';
import io, { Socket } from 'socket.io-client';
import {
    Operation,
    Pax,
    Location,
    Vehicle,
    PaxUpdateData,
    VehiclePositionData,
} from '@/types';

interface VehicleHistory {
    location: { lat: number; lng: number };
}

export function useOperationDetail() {
    const params = useParams();
    const operationId = params.id as string;
    const [operation, setOperation] = useState<Operation | null>(null);
    const [paxList, setPaxList] = useState<Pax[]>([]);
    const [vehiclePosition, setVehiclePosition] = useState<Vehicle | null>(null);
    const [locations, setLocations] = useState<Location[]>([]);
    const [vehiclePaths, setVehiclePaths] = useState<Record<string, { lat: number; lng: number }[]>>({});
    const [loading, setLoading] = useState(true);
    const socketRef = useRef<Socket | null>(null);
    const checkInEventIdsRef = useRef<Record<string, string>>({});

    const fetchVehicleHistory = async (vehicleId: string) => {
        try {
            const res = await api.get<VehicleHistory[]>(`/vehicles/${vehicleId}/history`);
            const history = res.data.map((h) => h.location);
            setVehiclePaths((prev) => ({
                ...prev,
                [vehicleId]: history.reverse(),
            }));
        } catch (err) {
            console.error(`Failed to fetch history for ${vehicleId}`, err);
        }
    };

    useEffect(() => {
        const fetchOperation = async () => {
            try {
                const res = await api.get<Operation>(`/operations/${operationId}`);
                setOperation(res.data);
                if (res.data.pax) {
                    setPaxList(res.data.pax);
                }
                if (res.data.vehicle_id) {
                    void fetchVehicleHistory(res.data.vehicle_id);
                }
            } catch (err) {
                console.error('Failed to fetch operation', err);
            } finally {
                setLoading(false);
            }
        };

        const fetchLocations = async () => {
            try {
                const res = await api.get<Location[]>('/locations');
                setLocations(res.data);
            } catch (err) {
                console.error('Failed to fetch locations', err);
            }
        };

        void fetchOperation();
        void fetchLocations();
    }, [operationId]);

    useEffect(() => {
        if (!socketRef.current) {
            socketRef.current = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');
        }
        const socket = socketRef.current;

        socket.on('connect', () => {
            console.log('Connected to WebSocket');
        });

        socket.on(`operation:${operationId}`, (data: PaxUpdateData) => {
            if (data.type === 'pax_update') {
                setPaxList((prev) => {
                    const index = prev.findIndex((p) => p._id === data.pax._id);
                    if (index > -1) {
                        const newArr = [...prev];
                        newArr[index] = data.pax;
                        return newArr;
                    }
                    return [...prev, data.pax];
                });
                if (data.checked_in_count !== undefined) {
                    setOperation((prev) => {
                        if (!prev) return null;
                        return {
                            ...prev,
                            checked_in_count: data.checked_in_count || 0,
                        };
                    });
                }
            }
        });
        console.log('operation:vehicle_position', operationId);
        socket.on(`operation:${operationId}:vehicle_position`, (data: VehiclePositionData) => {
            const vehicleId = data.vehicle_id;
            const newLocation = { lat: data.lat, lng: data.lng };
            
            setVehiclePosition({
                vehicle_id: vehicleId,
                location: newLocation,
                heading: data.heading,
                speed: data.speed,
            });

            if (vehicleId) {
                setVehiclePaths((prev) => {
                    const currentPath = prev[vehicleId] || [];
                    return {
                        ...prev,
                        [vehicleId]: [...currentPath, newLocation],
                    };
                });
            }
        });

        return () => {
            socket.off(`operation:${operationId}`);
            socket.off(`operation:${operationId}:vehicle_position`);
        };
    }, [operationId]);

    useEffect(() => {
        if (!operation?.vehicle_id || !socketRef.current) return;

        const socket = socketRef.current;

        const handleVehiclePosition = (data: VehiclePositionData) => {
            const vehicleId = data.vehicle_id;
            const newLocation = { lat: data.lat, lng: data.lng };
            
            setVehiclePosition({
                vehicle_id: vehicleId,
                location: newLocation,
                heading: data.heading,
                speed: data.speed,
            });

            if (vehicleId) {
                setVehiclePaths((prev) => {
                    const currentPath = prev[vehicleId] || [];
                    return {
                        ...prev,
                        [vehicleId]: [...currentPath, newLocation],
                    };
                });
            }
        };

        socket.on(`vehicle:${operation.vehicle_id}:position`, handleVehiclePosition);

        return () => {
            socket.off(`vehicle:${operation.vehicle_id}:position`, handleVehiclePosition);
        };
    }, [operation?.vehicle_id]);

    useEffect(() => {
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, []);

    const handleCheckIn = async (paxId: string, vehiclePosition: Vehicle | null, photoUrl?: string) => {
        try {
            let eventId = checkInEventIdsRef.current[paxId];
            if (!eventId) {
                const timestamp = Math.floor(Date.now() / 1000);
                eventId = `${operationId}-${paxId}-${timestamp}`;
                checkInEventIdsRef.current[paxId] = eventId;
            }
            
            await api.post(`/pax/${paxId}/checkin`, {
                method: 'manual',
                eventId,
                gps: {
                    lat: vehiclePosition?.location?.lat || 0,
                    lng: vehiclePosition?.location?.lng || 0,
                },
                photoUrl: photoUrl,
            });
            
            delete checkInEventIdsRef.current[paxId];
        } catch (err) {
            console.error('Failed to check in', err);
            throw err;
        }
    };

    return {
        operation,
        paxList,
        vehiclePosition,
        vehiclePaths,
        locations,
        loading,
        handleCheckIn,
    };
}


