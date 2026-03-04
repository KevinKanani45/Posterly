import { useEffect, useState } from "react";
import { Activity, Clock, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "react-toastify";
import { adminService } from "../../services/apis/adminService";
import type { AIRequest } from "../../types";
import { Loader } from "../../components/ui/Loader";
import { formatDate, cn } from "../../utils/utils";

export const AIRequests = () => {
    const [requests, setRequests] = useState<AIRequest[]>([]);
    const [pagination, setPagination] = useState<{ page: number; totalPages: number } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);

    useEffect(() => {
        const fetchRequests = async () => {
            setIsLoading(true);
            try {
                const response = await adminService.listAIRequests(page);
                setRequests(response.data);
                setPagination({ page: response.page, totalPages: response.totalPages });
            } catch {
                toast.error("Failed to fetch AI requests");
            } finally {
                setIsLoading(false);
            }
        };
        fetchRequests();
    }, [page]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                        <Activity className="h-6 w-6 text-blue-600" />
                        AI Request Logs
                    </h1>
                    <p className="text-gray-500 text-sm italic">Monitor real-time interactions with AI engines</p>
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Type / Status</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Latency</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Metadata</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center"><Loader /></td>
                                </tr>
                            ) : requests.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic">No AI requests logged yet</td>
                                </tr>
                            ) : (
                                requests.map((request) => (
                                    <tr key={request.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {request.status === 'success' ? (
                                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                ) : (
                                                    <AlertCircle className="h-4 w-4 text-red-500" />
                                                )}
                                                <div>
                                                    <div className="text-sm font-semibold text-gray-900">{request.requestType}</div>
                                                    <div className={cn(
                                                        "text-[10px] font-medium uppercase",
                                                        request.status === 'success' ? "text-green-600" : "text-red-600"
                                                    )}>{request.status}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5 text-xs text-gray-600">
                                                <Clock className="h-3 w-3 text-gray-400" />
                                                {request.latencyMs ? `${request.latencyMs}ms` : '---'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <code className="text-[10px] bg-gray-50 px-2 py-1 rounded text-gray-500 block truncate max-w-[200px]" title={JSON.stringify(request.metadata)}>
                                                {JSON.stringify(request.metadata)}
                                            </code>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-500">
                                            {formatDate(request.createdAt)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {pagination && pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => p - 1)}
                        className="p-1.5 rounded-lg border border-gray-200 enabled:hover:bg-gray-100 disabled:opacity-30 transition-all text-gray-500"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">Page {page} / {pagination.totalPages}</span>
                    <button
                        disabled={page === pagination.totalPages}
                        onClick={() => setPage(p => p + 1)}
                        className="p-1.5 rounded-lg border border-gray-200 enabled:hover:bg-gray-100 disabled:opacity-30 transition-all text-gray-500"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            )}
        </div>
    );
};
