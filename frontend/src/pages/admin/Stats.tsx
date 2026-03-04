import { useEffect, useState } from "react";
import { BarChart3, Users, Image as ImageIcon, Sparkles, TrendingUp, Cpu, Activity, AlertCircle, Clock } from "lucide-react";
import { toast } from "react-toastify";
import { adminService } from "../../services/apis/adminService";
import type { AdminStats as AdminStatsType } from "../../types";
import { Loader } from "../../components/ui/Loader";

export const AdminStats = () => {
  const [stats, setStats] = useState<AdminStatsType | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await adminService.getStats();
        setStats(data);
      } catch {
        toast.error("Failed to fetch statistics");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers || 0,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-100"
    },
    {
      title: "Active Users",
      value: stats?.activeUsers || 0,
      icon: TrendingUp,
      color: "text-green-600",
      bg: "bg-green-100"
    },
    {
      title: "Total Posters",
      value: stats?.totalPosters || 0,
      icon: ImageIcon,
      color: "text-purple-600",
      bg: "bg-purple-100"
    },
    {
      title: "Generated Today",
      value: stats?.postersToday || 0,
      icon: Sparkles,
      color: "text-orange-600",
      bg: "bg-orange-100"
    }
  ];

  const aiCards = [
    {
      title: "AI Requests",
      value: stats?.aiStats.totalRequests || 0,
      icon: Cpu,
      color: "text-indigo-600",
      bg: "bg-indigo-100"
    },
    {
      title: "Success Rate",
      value: `${stats ? (stats.aiStats.successRate * 100).toFixed(1) : 0}%`,
      icon: Activity,
      color: "text-emerald-600",
      bg: "bg-emerald-100"
    },
    {
      title: "Error Rate",
      value: `${stats ? (stats.aiStats.errorRate * 100).toFixed(1) : 0}%`,
      icon: AlertCircle,
      color: "text-rose-600",
      bg: "bg-rose-100"
    },
    {
      title: "Avg Latency",
      value: `${stats?.aiStats.avgLatencyMs.toFixed(0) || 0}ms`,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-100"
    }
  ];

  return (
    <div className="space-y-8">
        <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-blue-600" />
                System Statistics
            </h1>
            <p className="text-gray-500 text-sm italic">Overview of platform growth and AI performance metrics</p>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center"><Loader size="lg" /></div>
        ) : (
          <div className="space-y-8">
            <section>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {statCards.map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`${stat.bg} p-2 rounded-lg`}>
                            <stat.icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{stat.title}</p>
                            <h2 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h2>
                        </div>
                    </div>
                    ))}
                </div>
            </section>

            <section>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Sparkles className="h-3 w-3" /> AI Reliability
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {aiCards.map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`${stat.bg} p-2 rounded-lg`}>
                            <stat.icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{stat.title}</p>
                            <h2 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h2>
                        </div>
                    </div>
                    ))}
                </div>
            </section>
          </div>
        )}
    </div>
  );
};
