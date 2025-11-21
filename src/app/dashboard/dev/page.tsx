'use client';

import { Play, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { useDevOperations } from '@/hooks/useDevOperations';
import { Operation } from '@/types';

export default function DevPage() {
    const { operations, loading, starting, checkConditions, handleStart } = useDevOperations();

    if (loading) {
        return (
            <div className="p-6">
                <div className="text-center">Yükleniyor...</div>
            </div>
        );
    }

    const onStart = async (operationId: string) => {
        try {
            await handleStart(operationId);
            alert('Operasyon başarıyla başlatıldı!');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Operasyon başlatılamadı';
            alert(`Hata: ${errorMessage}`);
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Dev Tools - Operasyon Yönetimi</h1>

            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {operations.map((op: Operation) => {
                        const conditions = checkConditions(op);
                        const canStart = op.status === 'planned' && conditions.valid;

                        return (
                            <li key={op._id} className="p-6 hover:bg-gray-50">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center">
                                            <h3 className="text-lg font-medium text-gray-900">{op.tour_name}</h3>
                                            <span
                                                className={`ml-3 px-2 py-1 text-xs font-semibold rounded-full ${
                                                    op.status === 'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : op.status === 'completed'
                                                          ? 'bg-blue-100 text-blue-800'
                                                          : op.status === 'cancelled'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-yellow-100 text-yellow-800'
                                                }`}
                                            >
                                                {op.status}
                                            </span>
                                        </div>
                                        <div className="mt-2 text-sm text-gray-500">
                                            <p>Code: {op.code || 'N/A'}</p>
                                            <p>
                                                Pax: {op.checked_in_count} / {op.total_pax}
                                            </p>
                                            {op.vehicle_id && <p>Araç: {op.vehicle_id}</p>}
                                            {op.driver_id && <p>Şoför: {op.driver_id}</p>}
                                            {op.guide_id && <p>Rehber: {op.guide_id}</p>}
                                        </div>

                                        {op.status === 'planned' && (
                                            <div className="mt-3">
                                                {conditions.valid ? (
                                                    <div className="flex items-center text-sm text-green-600">
                                                        <CheckCircle className="w-4 h-4 mr-2" />
                                                        <span>Tüm koşullar sağlandı - Operasyon başlatılabilir</span>
                                                    </div>
                                                ) : (
                                                    <div className="mt-2">
                                                        <div className="flex items-center text-sm text-red-600 mb-2">
                                                            <AlertCircle className="w-4 h-4 mr-2" />
                                                            <span>Operasyon başlatılamaz:</span>
                                                        </div>
                                                        <ul className="list-disc list-inside text-sm text-red-600 ml-6">
                                                            {conditions.reasons.map((reason, idx) => (
                                                                <li key={idx}>{reason}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="ml-4">
                                        {op.status === 'planned' && (
                                            <button
                                                onClick={() => onStart(op._id)}
                                                disabled={!canStart || starting === op._id}
                                                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium ${
                                                    canStart && starting !== op._id
                                                        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                }`}
                                            >
                                                {starting === op._id ? (
                                                    <>
                                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                        Başlatılıyor...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Play className="w-4 h-4 mr-2" />
                                                        Başlat
                                                    </>
                                                )}
                                            </button>
                                        )}
                                        {op.status === 'active' && (
                                            <div className="flex items-center text-sm text-green-600">
                                                <CheckCircle className="w-4 h-4 mr-2" />
                                                <span>Aktif</span>
                                            </div>
                                        )}
                                        {op.status === 'completed' && (
                                            <div className="flex items-center text-sm text-blue-600">
                                                <CheckCircle className="w-4 h-4 mr-2" />
                                                <span>Tamamlandı</span>
                                            </div>
                                        )}
                                        {op.status === 'cancelled' && (
                                            <div className="flex items-center text-sm text-red-600">
                                                <XCircle className="w-4 h-4 mr-2" />
                                                <span>İptal Edildi</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>
    );
}

