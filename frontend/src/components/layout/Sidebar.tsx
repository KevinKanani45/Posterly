import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Layout, 
  Home, 
  PlusSquare, 
  Users, 
  BarChart3, 
  LogOut, 
  User as UserIcon,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { cn } from "../../utils/utils";
import { toast } from "react-toastify";

export const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isAdmin = user?.role === 'admin';

  const navItems = [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    { icon: PlusSquare, label: "Create Poster", href: "/create" },
    { icon: UserIcon, label: "My Profile", href: "/profile" },
  ];

  const adminItems = [
    { icon: BarChart3, label: "System Stats", href: "/admin/stats" },
    { icon: Users, label: "User Management", href: "/admin/users" },
    { icon: Layout, label: "Layout Templates", href: "/admin/templates" },
    { icon: Sparkles, label: "AI Requests", href: "/admin/ai-requests" },
  ];

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const NavLink = ({ item }: { item: typeof navItems[0] }) => {
    const isActive = location.pathname === item.href;
    return (
      <Link
        to={item.href}
        className={cn(
          "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors group",
          isActive 
            ? "bg-blue-50 text-blue-700" 
            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        )}
      >
        <item.icon className={cn("h-5 w-5", isActive ? "text-blue-700" : "text-gray-400 group-hover:text-gray-900")} />
        {!isCollapsed && <span className="font-medium">{item.label}</span>}
      </Link>
    );
  };

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 h-screen bg-white border-r border-gray-200 z-50 transition-all duration-300 flex flex-col",
        isCollapsed ? "w-20" : "w-64"
      )}
    >
      {/* Header */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-gray-100">
        {!isCollapsed && (
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Layout className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Posterly</span>
          </Link>
        )}
        {isCollapsed && (
          <div className="bg-blue-600 p-1.5 rounded-lg mx-auto">
            <Layout className="h-5 w-5 text-white" />
          </div>
        )}
        
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-600 transition-colors hidden lg:block"
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-6 overflow-y-auto py-6">
        <div>
          {!isCollapsed && <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Menu</p>}
          <div className="space-y-1">
            {navItems.map((item) => <NavLink key={item.href} item={item} />)}
          </div>
        </div>

        {isAdmin && (
          <div>
            {!isCollapsed && <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Admin</p>}
            <div className="space-y-1">
              {adminItems.map((item) => <NavLink key={item.href} item={item} />)}
            </div>
          </div>
        )}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-200">
        {!isCollapsed ? (
          <div className="flex flex-col gap-4 px-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-slate-950 flex items-center justify-center text-white font-bold border border-slate-800 shadow-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                <p className="text-xs font-medium text-slate-500 truncate">{user?.role === 'admin' ? 'Administrator' : 'Creator'}</p>
              </div>
            </div>
            
            <button 
              onClick={handleLogout}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-red-50 text-red-600 font-bold text-sm border border-red-100/50 hover:bg-red-600 hover:text-white hover:shadow-lg hover:shadow-red-200 transition-all duration-300 active:scale-[0.98]"
            >
              <LogOut size={16} strokeWidth={2.5} />
              Sign out
            </button>
          </div>
        ) : (
          <button 
            onClick={handleLogout}
            title="Sign out"
            className="w-full aspect-square flex items-center justify-center bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white hover:shadow-lg hover:shadow-red-200 transition-all duration-300 active:scale-[0.95]"
          >
            <LogOut size={20} strokeWidth={2.5} />
          </button>
        )}
      </div>
    </aside>
  );
};
