import { Link, useLocation } from "react-router-dom";
import { BarChart3, Users, Layout, Plus, Image as ImageIcon, Activity } from "lucide-react";
import { cn } from "../../utils/utils";

export const AdminNav = () => {
  const location = useLocation();

  const links = [
    { name: "Statistics", href: "/admin/stats", icon: BarChart3 },
    { name: "Layouts", href: "/admin/templates", icon: Layout },
    { name: "Users", href: "/admin/users", icon: Users },
    { name: "AI Logs", href: "/admin/ai-requests", icon: Activity },
  ];

  const userLinks = [
    { name: "My Posters", href: "/dashboard", icon: ImageIcon },
    { name: "Create Poster", href: "/create", icon: Plus },
  ];

  return (
    <div className="bg-white shadow-sm border-b border-gray-200 sticky pl-0 md:pl-4 top-16 z-30">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between py-2">
          
          {/* Admin Management Links */}
          <nav className="flex items-center space-x-1 overflow-x-auto pb-2 md:pb-0">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.href;
              return (
                <Link
                  key={link.name}
                  to={link.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <Icon className={cn("h-4 w-4", isActive ? "text-blue-700" : "text-gray-400")} />
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Separation line for mobile */}
          <div className="h-px w-full bg-gray-200 my-2 md:hidden" />

          {/* Personal Creation Links */}
          <nav className="flex items-center space-x-1 overflow-x-auto">
            {userLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.href;
              return (
                <Link
                  key={link.name}
                  to={link.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-colors",
                    isActive
                      ? "bg-purple-50 text-purple-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <Icon className={cn("h-4 w-4", isActive ? "text-purple-700" : "text-gray-400")} />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
};
