import { useState, useEffect } from "react";
import authService from "../../services/authService";
import { Shield, Lock, Key, Loader } from "lucide-react";

function SecuritySettings() {
  const [loading, setLoading] = useState(true);
  const [security, setSecurity] = useState({
    twoFactorEnabled: false,
    lastPasswordChange: null
  });

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchSecuritySettings();
  }, []);

  const fetchSecuritySettings = async () => {
    try {
      setLoading(true);
      const user = await authService.getMe();
      if (user && user.securitySettings) {
        setSecurity(user.securitySettings);
      }
    } catch (error) {
      console.error("Failed to fetch security settings", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setMessage({ type: "error", text: "New passwords do not match." });
      return;
    }
    if (passwords.new.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters." });
      return;
    }

    try {
      // In a real app, we should verify 'current' password first.
      // Since our simple updateProfile endpoint allows password update directly (for now),
      // we will just proceed. A specific change-password endpoint is better practice.
      await authService.updateProfile({ password: passwords.new });

      setMessage({ type: "success", text: "Password updated successfully!" });
      setPasswords({ current: "", new: "", confirm: "" });
      fetchSecuritySettings(); // Refresh to get new lastPasswordChange date
    } catch (error) {
      console.error("Failed to update password", error);
      setMessage({ type: "error", text: "Failed to update password." });
    }
  };

  if (loading) {
    return <div className="flex justify-center py-10"><Loader className="animate-spin text-green-600" /></div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 transition-colors">Security Settings</h2>

      {message.text && (
        <div className={`mb-4 p-3 rounded-lg ${message.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
          {message.text}
        </div>
      )}

      <div className="space-y-6">
        {/* Change Password */}
        <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6 transition-colors">
          <h3 className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white mb-4 transition-colors">
            <Key className="w-5 h-5 text-yellow-500" />
            Change Password
          </h3>
          <p className="text-sm text-gray-500 dark:text-slate-400 mb-4 transition-colors">
            Last changed: {security.lastPasswordChange ? new Date(security.lastPasswordChange).toLocaleDateString() : 'Never'}
          </p>

          <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">New Password</label>
              <input
                type="password"
                name="new"
                value={passwords.new}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Confirm New Password</label>
              <input
                type="password"
                name="confirm"
                value={passwords.confirm}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                required
              />
            </div>
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition"
            >
              Update Password
            </button>
          </form>
        </div>

        {/* 2FA */}
        <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-6 opacity-75 transition-colors">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white mb-2 transition-colors">
                <Shield className="w-5 h-5 text-blue-600" />
                Two-Factor Authentication (2FA)
              </h3>
              <p className="text-sm text-gray-500 dark:text-slate-400 max-w-lg transition-colors">
                Add an extra layer of security to your account by requiring a verification code when logging in.
              </p>
            </div>
            <button disabled className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg font-medium text-gray-400 dark:text-slate-500 bg-gray-100 dark:bg-slate-700 cursor-not-allowed transition-colors">
              Coming Soon
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SecuritySettings;
