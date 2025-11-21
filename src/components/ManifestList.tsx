import { Pax } from '@/types';

interface ManifestListProps {
    paxList: Pax[];
    onCheckIn: (paxId: string) => void;
    isMobile?: boolean;
}

export default function ManifestList({ paxList, onCheckIn, isMobile = false }: ManifestListProps) {
    return (
        <div className={`${isMobile ? '' : 'h-full flex flex-col'}`}>
            {!isMobile && (
                <div className="p-4 border-b flex-shrink-0">
                    <h2 className="text-lg font-semibold">Manifest</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        {paxList.filter(p => p.status === 'checked_in').length} / {paxList.length} checked in
                    </p>
                </div>
            )}
            <ul className={`divide-y ${isMobile ? '' : 'flex-1 overflow-y-auto'}`}>
                {paxList.length === 0 ? (
                    <li className="p-4 text-center text-gray-500">No passengers</li>
                ) : (
                    paxList.map((pax, index) => (
                        <li key={pax._id} className="p-3 sm:p-4 hover:bg-gray-50">
                            <div className="flex items-start justify-between gap-2 sm:gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded flex-shrink-0">
                                            #{index + 1}
                                        </span>
                                        <p className="font-semibold text-gray-900 truncate">{pax.name}</p>
                                    </div>
                                    <div className="space-y-1 mt-2">
                                        {pax.phone && (
                                            <p className="text-xs sm:text-sm text-gray-700 break-words">
                                                <span className="font-medium">Tel:</span> {pax.phone}
                                            </p>
                                        )}
                                        <p className="text-xs sm:text-sm text-gray-600">
                                            <span className="font-medium">Koltuk:</span> {pax.seat_no || 'N/A'}
                                        </p>
                                    </div>
                                    <p
                                        className={`text-xs mt-2 font-medium ${pax.status === 'checked_in'
                                                ? 'text-green-600'
                                                : pax.status === 'no_show'
                                                ? 'text-red-600'
                                                : 'text-yellow-600'
                                            }`}
                                    >
                                        Durum: {pax.status === 'checked_in' ? 'Check-in Yapıldı' : 
                                               pax.status === 'no_show' ? 'Gelmedi' : 
                                               'Bekliyor'}
                                    </p>
                                </div>
                                {pax.status !== 'checked_in' && (
                                    <button
                                        onClick={() => onCheckIn(pax._id)}
                                        className="ml-2 px-2 sm:px-3 py-1 sm:py-1.5 bg-indigo-600 text-white text-xs sm:text-sm rounded hover:bg-indigo-700 whitespace-nowrap flex-shrink-0"
                                    >
                                        Check-in
                                    </button>
                                )}
                            </div>
                        </li>
                    ))
                )}
            </ul>
        </div>
    );
}
