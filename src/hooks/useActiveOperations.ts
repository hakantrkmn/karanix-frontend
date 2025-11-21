import { useEffect, useState } from 'react';
import api from '@/lib/api';
import io, { Socket } from 'socket.io-client';
import { Operation, Pax, PickupPoint, OperationUpdateData } from '@/types';

export function useActiveOperations() {
    const [pickupPoints, setPickupPoints] = useState<PickupPoint[]>([]);
    const [operations, setOperations] = useState<Operation[]>([]);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const fetchActiveOperations = async () => {
            try {
                const res = await api.get<Operation[]>('/operations?status=active');
                const operationsData = res.data;

                const allPickupPoints: PickupPoint[] = [];

                operationsData.forEach((op) => {
                    if (op.pax && Array.isArray(op.pax)) {
                        op.pax.forEach((pax: Pax) => {
                            if (pax.pickup_point) {
                                allPickupPoints.push({
                                    ...pax.pickup_point,
                                    paxName: pax.name,
                                    operationId: op._id, // Operasyon ID'sini ekle
                                });
                            }
                        });
                    }
                });

                setPickupPoints(allPickupPoints);
                setOperations(operationsData);
            } catch (err) {
                console.error('Failed to fetch active operations', err);
            }
        };

        void fetchActiveOperations();

        const socket: Socket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');

        socket.on('connect', () => {
            console.log('Connected to WebSocket');
            setIsConnected(true);
        });

        socket.on('disconnect', () => {
            console.log('Disconnected from WebSocket');
            setIsConnected(false);
        });

        socket.on('operation', (data: OperationUpdateData) => {
            if (data.type === 'status_change' || data.type === 'pax_update') {
                void fetchActiveOperations();
            }
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return { pickupPoints, operations, isConnected };
}


