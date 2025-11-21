import { useEffect, useState } from 'react';
import api from '@/lib/api';
import io, { Socket } from 'socket.io-client';
import { Operation } from '@/types';

type FilterType = 'all' | 'today' | 'tomorrow';

export function useOperations(filter: FilterType = 'today') {
    const [operations, setOperations] = useState<Operation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOperations = async () => {
            try {
                let url = '/operations';
                const params = new URLSearchParams();

                if (filter === 'today') {
                    const today = new Date().toISOString().split('T')[0];
                    params.append('date', today);
                } else if (filter === 'tomorrow') {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    params.append('date', tomorrow.toISOString().split('T')[0]);
                }

                if (params.toString()) {
                    url += '?' + params.toString();
                }

                const res = await api.get<Operation[]>(url);
                setOperations(res.data);
            } catch (err) {
                console.error('Failed to fetch operations', err);
            } finally {
                setLoading(false);
            }
        };

        void fetchOperations();
    }, [filter]);

    return { operations, loading, setOperations };
}


