import { useState, useEffect } from "react";
import authService from "../../services/authService";
import { Bell, Mail, Smartphone, Loader, Save } from "lucide-react";

function NotificationSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    emailOrderUpdates: true,
    emailPromotions: true,
    smsOrderUpdates: true,
    pushGardenReminders: true
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const user = await authService.getMe();
      if (user && user.notificationPreferences) {
        setSettings(user.notificationPreferences);
      }
    } catch (error) {
      console.error("Failed to fetch notification settings", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await authService.updateProfile({ notificationPreferences: settings });
      alert("Preferences saved successfully!");
    } catch (error) {
      console.error("Failed to save settings", error);
      alert("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-10"><Loader className="animate-spin text-green-600" /></div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 transition-colors">Notification Preferences</h2>

      <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl overflow-hidden divide-y divide-gray-100 dark:divide-slate-800 transition-colors">
        <div className="p-6">
          <h3 className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white mb-4 transition-colors">
            <Mail className="w-5 h-5 text-blue-500" />
            Email Notifications
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-700 dark:text-slate-200 transition-colors">Order Updates</p>
                <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors">Receive emails about your order status.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.emailOrderUpdates}
                  onChange={() => handleToggle("emailOrderUpdates")}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-slate-800 after:border-gray-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 transition-colors"></div>
              </label>
            </div>

            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-700 dark:text-slate-200 transition-colors">Promotions & Offers</p>
                <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors">Get updates on sales and new arrivals.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.emailPromotions}
                  onChange={() => handleToggle("emailPromotions")}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-slate-800 after:border-gray-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 transition-colors"></div>
              </label>
            </div>
          </div>
        </div>

        <div className="p-6">
          <h3 className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white mb-4 transition-colors">
            <Smartphone className="w-5 h-5 text-purple-500" />
            SMS & Push Notifications
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-700 dark:text-slate-200 transition-colors">SMS Order Updates</p>
                <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors">Receive text messages for delivery tracking.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.smsOrderUpdates}
                  onChange={() => handleToggle("smsOrderUpdates")}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-slate-800 after:border-gray-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 transition-colors"></div>
              </label>
            </div>

            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-700 dark:text-slate-200 transition-colors">Garden Reminders (Push)</p>
                <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors">Get reminded when to water your plants.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.pushGardenReminders}
                  onChange={() => handleToggle("pushGardenReminders")}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-slate-800 after:border-gray-300 dark:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 transition-colors"></div>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition disabled:bg-gray-400"
        >
          {saving ? "Saving..." : (
            <>
              <Save className="w-4 h-4" />
              Save Preferences
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default NotificationSettings;
