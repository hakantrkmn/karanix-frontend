import { Operation } from '@/types';
import { useRouter } from 'next/navigation';

interface OperationListItemProps {
    operation: Operation;
}

export default function OperationListItem({ operation }: OperationListItemProps) {
    const router = useRouter();

    return (
        <li
            className="hover:bg-gray-50 cursor-pointer"
            onClick={() => router.push(`/dashboard/operations/${operation._id}`)}
        >
            <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-indigo-600 truncate">
                        {operation.tour_name}
                    </p>
                    <div className="ml-2 flex-shrink-0 flex">
                        <p
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${operation.status === 'active'
                                    ? 'bg-green-100 text-green-800'
                                    : operation.status === 'completed'
                                        ? 'bg-blue-100 text-blue-800'
                                        : 'bg-yellow-100 text-yellow-800'
                                }`}
                        >
                            {operation.status}
                        </p>
                    </div>
                </div>
                <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex flex-col gap-1">
                        <p className="flex items-center text-sm text-gray-500">
                            Pax: {operation.checked_in_count} / {operation.total_pax}
                        </p>
                        {operation.pax && operation.pax.length > 0 && (
                            <div className="mt-1">
                                <p className="text-xs font-semibold text-gray-600">Müşteriler:</p>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {operation.pax.slice(0, 5).map((pax) => (
                                        <span key={pax._id} className="text-xs text-gray-600">
                                            {pax.name} {pax.phone && `(${pax.phone})`}
                                        </span>
                                    ))}
                                    {operation.pax.length > 5 && (
                                        <span className="text-xs text-gray-400">
                                            +{operation.pax.length - 5} daha
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <p>Start: {new Date(operation.start_time).toLocaleString()}</p>
                    </div>
                </div>
            </div>
        </li>
    );
}
