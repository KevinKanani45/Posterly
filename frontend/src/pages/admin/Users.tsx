import { useEffect, useState } from "react";
import { Users, Mail, Shield, ShieldCheck, Search, Ban, CheckCircle2 } from "lucide-react";
import { toast } from "react-toastify";
import { adminService } from "../../services/apis/adminService";
import type { User, UserStatus } from "../../types";
import { Loader } from "../../components/ui/Loader";
import { formatDate, cn } from "../../utils/utils";

export const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await adminService.getUsers();
      setUsers(response.data);
    } catch {
      toast.error("Failed to fetch users");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (user: User) => {
    const newStatus: UserStatus = user.status === 'active' ? 'suspended' : 'active';
    const confirmMsg = newStatus === 'suspended' 
        ? "Suspend this user? They will not be able to login." 
        : "Reactivate this user?";

    if (window.confirm(confirmMsg)) {
      try {
        await adminService.updateUserStatus(user.id, newStatus);
        toast.success(`User ${newStatus === 'active' ? 'activated' : 'suspended'}`);
        setUsers(users.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
      } catch {
        toast.error("Failed to update user status");
      }
    }
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-gray-50/50">
      <main className="flex-grow container mx-auto py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="h-6 w-6 text-blue-600" />
              User Management
            </h1>
            <p className="text-gray-500 text-sm">Monitor and manage access for all registered users</p>
          </div>
          
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              placeholder="Search users..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="py-24 flex justify-center"><Loader size="lg" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                  <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">User Info</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Permissions</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Activity</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                  {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-sm">
                              {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                              <div className="font-semibold text-gray-900 text-sm">{user.name}</div>
                              <div className="text-[11px] text-gray-500 flex items-center gap-1">
                              <Mail className="h-3 w-3" /> {user.email}
                              </div>
                          </div>
                          </div>
                      </td>
                      <td className="px-6 py-4">
                          <div className="flex flex-col gap-1.5">
                              <div className={cn(
                                  "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium transition-colors",
                                  user.status === 'active' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                              )}>
                                  {user.status === 'active' ? <CheckCircle2 className="h-2.5 w-2.5" /> : <Ban className="h-2.5 w-2.5" />}
                                  {user.status}
                              </div>
                              <div className={cn(
                                  "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium transition-colors",
                                  user.role === 'admin' ? "bg-purple-50 text-purple-700" : "bg-blue-50 text-blue-700"
                              )}>
                                  {user.role === 'admin' ? <ShieldCheck className="h-2.5 w-2.5" /> : <Shield className="h-2.5 w-2.5" />}
                                  {user.role}
                              </div>
                          </div>
                      </td>
                      <td className="px-6 py-4">
                          <div className="text-[11px] text-gray-500 font-medium">Joined {formatDate(user.createdAt)}</div>
                          <div className="text-[10px] text-gray-400">Last: {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                          <button
                              onClick={() => handleToggleStatus(user)}
                              className={cn(
                                  "p-1.5 rounded-lg border transition-colors",
                                  user.status === 'active' 
                                      ? "text-orange-600 bg-white border-orange-100 hover:bg-orange-50" 
                                      : "text-green-600 bg-white border-green-100 hover:bg-green-50"
                              )}
                              title={user.status === 'active' ? "Suspend User" : "Activate User"}
                          >
                              {user.status === 'active' ? <Ban className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                          </button>
                      </td>
                      </tr>
                  ))}
                  </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
