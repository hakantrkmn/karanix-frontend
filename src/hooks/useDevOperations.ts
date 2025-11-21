import { useEffect, useState } from 'react';
import api from '@/lib/api';
import io, { Socket } from 'socket.io-client';
import { Operation, OperationUpdateData } from '@/types';

interface OperationConditions {
    valid: boolean;
    reasons: string[];
}

export function useDevOperations() {
    const [operations, setOperations] = useState<Operation[]>([]);
    const [loading, setLoading] = useState(true);
    const [starting, setStarting] = useState<string | null>(null);

    useEffect(() => {
        const fetchOperations = async () => {
            try {
                const res = await api.get<Operation[]>('/operations');
                setOperations(res.data);
            } catch (err) {
                console.error('Failed to fetch operations', err);
            } finally {
                setLoading(false);
            }
        };

        void fetchOperations();
    }, []);

    useEffect(() => {
        const socket: Socket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001');

        socket.on('connect', () => {
            console.log('Connected to WebSocket');
        });

        const handleOperationUpdate = (data: OperationUpdateData) => {
            if (data.type === 'status_change') {
                api.get<Operation[]>('/operations')
                    .then((res) => setOperations(res.data))
                    .catch((err) => console.error('Failed to refresh operations', err));
            }
        };

        operations.forEach((op) => {
            socket.on(`operation:${op._id}`, handleOperationUpdate);
        });

        return () => {
            operations.forEach((op) => {
                socket.off(`operation:${op._id}`, handleOperationUpdate);
            });
            socket.disconnect();
        };
    }, [operations]);

    const checkConditions = (operation: Operation): OperationConditions => {
        const reasons: string[] = [];

        if (operation.status === 'active') {
            reasons.push('Operasyon zaten aktif');
        }
        if (operation.status === 'completed') {
            reasons.push('Operasyon tamamlanmış');
        }
        if (operation.status === 'cancelled') {
            reasons.push('Operasyon iptal edilmiş');
        }

        if (!operation.vehicle_id) {
            reasons.push('Araç atanmamış');
        }
        if (!operation.driver_id) {
            reasons.push('Şoför atanmamış');
        }
        if (!operation.guide_id) {
            reasons.push('Rehber atanmamış');
        }

        return {
            valid: reasons.length === 0,
            reasons,
        };
    };

    const handleStart = async (operationId: string) => {
        const operation = operations.find((op) => op._id === operationId);
        if (!operation) return;

        if (operation.status !== 'planned') {
            throw new Error(`Operasyon başlatılamaz: Operasyon durumu "${operation.status}"`);
        }

        setStarting(operationId);
        try {
            await api.post(`/operations/${operationId}/start`);
            const res = await api.get<Operation[]>('/operations');
            setOperations(res.data);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Operasyon başlatılamadı';
            console.error('Failed to start operation', err);
            throw new Error(errorMessage);
        } finally {
            setStarting(null);
        }
    };

    return {
        operations,
        loading,
        starting,
        checkConditions,
        handleStart,
    };
}


