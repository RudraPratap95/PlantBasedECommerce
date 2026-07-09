import { useState, useEffect } from 'react';
import superAdminService from '../services/superAdminService';
import { toast } from 'react-hot-toast';
import { Shield, ShieldAlert, ShieldCheck, User as UserIcon } from 'lucide-react';

const SuperAdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await superAdminService.getAllUsers();
      setUsers(data.data);
    } catch (error) {
      toast.error('Failed to fetch users');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePromote = async (userId) => {
    try {
      const confirmed = window.confirm("Are you sure you want to promote this user to admin?");
      if (!confirmed) return;

      await superAdminService.promoteToAdmin(userId);
      toast.success('User promoted to Admin');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to promote user');
    }
  };

  const handleDemote = async (userId) => {
    try {
      const confirmed = window.confirm("Are you sure you want to demote this admin to user?");
      if (!confirmed) return;

      await superAdminService.demoteToUser(userId);
      toast.success('Admin demoted to User');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to demote user');
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'super_admin': return <ShieldAlert className="text-purple-600" size={18} />;
      case 'admin': return <ShieldCheck className="text-blue-600" size={18} />;
      default: return <UserIcon className="text-gray-500 dark:text-slate-400 transition-colors" size={18} />;
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'super_admin':
        return <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Super Admin</span>;
      case 'admin':
        return <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Admin</span>;
      case 'seller':
        return <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs font-bold shadow-sm">Seller</span>;
      default:
        return <span className="bg-gray-100 dark:bg-slate-700 text-gray-800 dark:text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm transition-colors">User</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-300">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3 transition-colors">
            <Shield className="text-purple-700" size={32} />
            Super Admin Portal
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-slate-400 transition-colors">Ultimate control panel for system administrators.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 shadow-lg rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-700 transition-colors">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 transition-colors">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white transition-colors">User Role Management</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500 dark:text-slate-400 transition-colors">
            <thead className="text-xs text-gray-700 dark:text-slate-300 uppercase bg-gray-50/50 dark:bg-slate-800/50 transition-colors">
              <tr>
                <th className="px-6 py-4 font-bold">User</th>
                <th className="px-6 py-4 font-bold">Email</th>
                <th className="px-6 py-4 font-bold">Role</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700 transition-colors">
              {users.map((user) => (
                <tr key={user._id} className="bg-white dark:bg-slate-800 hover:bg-gray-50/50 dark:hover:bg-slate-700/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-100 to-blue-50 flex items-center justify-center text-purple-700 font-bold border border-purple-100">
                        {user.username?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white transition-colors">{user.username}</div>
                        <div className="text-xs text-gray-500 dark:text-slate-400 transition-colors">{user.fullName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {user.email}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getRoleIcon(user.role)}
                      {getRoleBadge(user.role)}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {user.role === 'user' && (
                      <button
                        onClick={() => handlePromote(user._id)}
                        className="text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-xs font-bold transition shadow-sm"
                      >
                        Promote to Admin
                      </button>
                    )}
                    {user.role === 'admin' && (
                      <button
                        onClick={() => handleDemote(user._id)}
                        className="text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg text-xs font-bold transition border border-red-200"
                      >
                        Demote to User
                      </button>
                    )}
                    {user.role === 'super_admin' && (
                      <span className="text-gray-400 dark:text-slate-500 text-xs italic transition-colors">Protected</span>
                    )}
                    {user.role === 'seller' && (
                      <span className="text-gray-400 dark:text-slate-500 text-xs italic transition-colors">Seller Account</span>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-gray-500 dark:text-slate-400 transition-colors">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
