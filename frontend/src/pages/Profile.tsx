import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { Mail, Shield, Calendar, Edit3 } from "lucide-react";
import { Button } from "../components/ui/Button";
import { EditProfileModal } from "./EditProfileModal";
import { toast } from "react-toastify";

export const Profile = () => {
  const { user, updateProfile, isLoading } = useAuthStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleUpdateProfile = async (data: { name: string }) => {
    try {
      await updateProfile(data);
      toast.success("Profile updated successfully");
      setIsEditModalOpen(false);
    } catch {
      toast.error("Failed to update profile");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Account Profile</h1>
          <p className="text-gray-500 text-sm italic">Access and manage your personal account information</p>
        </div>
        <Button className="gap-2" variant="outline" onClick={() => setIsEditModalOpen(true)}>
          <Edit3 size={16} />
          Edit Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="h-24 bg-blue-600 relative">
             <div className="absolute -bottom-10 left-6 h-20 w-20 rounded-xl bg-white p-1">
               <div className="h-full w-full rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 text-2xl font-bold border border-blue-100">
                 {user?.name?.charAt(0).toUpperCase()}
               </div>
             </div>
          </div>
          <div className="pt-14 pb-6 px-6">
            <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
            <p className="text-xs font-semibold text-blue-600 bg-blue-50 inline-block px-2 py-1 rounded mt-1 capitalize">
              {user?.role}
            </p>
            
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 text-gray-600">
                <Mail size={16} className="text-gray-400" />
                <span className="text-sm">{user?.email}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Shield size={16} className="text-gray-400" />
                <span className="text-sm capitalize">{user?.status || 'Active'}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Calendar size={16} className="text-gray-400" />
                <span className="text-sm">Member since 2024</span>
              </div>
            </div>
          </div>
        </div>

        {/* Settings/Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Account Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Full Name</label>
                  <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Email</label>
                  <p className="text-sm font-semibold text-gray-900">{user?.email}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Role</label>
                  <p className="text-sm font-semibold text-gray-900 capitalize">{user?.role}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Status</label>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <p className="text-sm font-semibold text-gray-900">Active</p>
                  </div>
                </div>
              </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 border-l-4 border-l-blue-600 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">System Preferences</h3>
                <p className="text-gray-500 text-xs mt-1">Configure your design studio experience</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => {
                import('react-toastify').then(({ toast }) => toast.info('System preferences are coming soon!'));
              }}>Configure</Button>
          </div>
        </div>
      </div>

      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleUpdateProfile}
        isLoading={isLoading}
        user={user}
      />
    </div>
  );
};
