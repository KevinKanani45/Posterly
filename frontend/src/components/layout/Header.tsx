import { Link, useLocation } from "react-router-dom";
import { Layout, LogOut, Plus, Settings } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { Button } from "../ui/Button";


export const Header = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const location = useLocation();

  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-blue-600 p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
            <Layout className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Posterly
          </span>
        </Link>

        {!isAuthPage && (
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors hidden md:block">
                  My Posters
                </Link>
                {user?.role === 'admin' && (
                  <Link 
                    to="/admin/stats" 
                    className="flex items-center gap-1.5 text-sm font-medium text-purple-600 bg-purple-50 px-3 py-1.5 rounded-full hover:bg-purple-100 transition-colors hidden md:flex"
                  >
                    <Settings className="h-4 w-4" />
                    Admin Area
                  </Link>
                )}
                <Link to="/create">
                  <Button size="sm" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create
                  </Button>
                </Link>
                <div className="h-6 w-px bg-gray-200" />
                <button
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
