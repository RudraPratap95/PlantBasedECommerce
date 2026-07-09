import { useState, useContext, lazy, Suspense } from "react";
import AuthContext from "../../context/AuthContext";
import { Store, User, MapPin, Save, Map as MapIcon } from "lucide-react";
import toast from "react-hot-toast";
import sellerService from "../../services/sellerService";
const LocationModal = lazy(() => import("../common/LocationModal"));

function SellerSettings() {
  const { user, setUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);

  const [formData, setFormData] = useState({
    businessName: user?.businessDetails?.businessName || "",
    description: user?.businessDetails?.description || "",
    address: user?.businessDetails?.address || "",
    pincode: user?.businessDetails?.pincode || "",
    location: user?.businessDetails?.location ? {
      lat: user.businessDetails.location.coordinates[1],
      lng: user.businessDetails.location.coordinates[0]
    } : null
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await sellerService.updateSellerProfile(formData);

      // Update local context
      setUser({
        ...user,
        businessDetails: res.user.businessDetails
      });

      toast.success("Store settings updated successfully!");
    } catch (error) {
      console.error("Failed to update seller settings", error);
      toast.error(error.message || "Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6 animate-fadeIn">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors">Store Settings</h1>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300 flex items-center gap-2 transition-colors">
                <Store size={16} className="text-gray-400 border-none" /> Business Name
              </label>
              <input
                type="text"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-slate-300 flex items-center gap-2 transition-colors">
                <MapPin size={16} className="text-gray-400" /> Pincode
              </label>
              <input
                type="text"
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300 flex items-center gap-2 transition-colors">
              <User size={16} className="text-gray-400" /> Business Description
            </label>
            <textarea
              rows="4"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300 flex items-center gap-2 transition-colors">
              <MapPin size={16} className="text-gray-400" /> Store Address
            </label>
            <textarea
              rows="2"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-colors"
            />
          </div>

          <div className="pt-4">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300 mb-2 block transition-colors">Store Map Location</label>
            <button
              type="button"
              onClick={() => setIsMapOpen(true)}
              className={`w-full flex items-center justify-center gap-3 py-4 rounded-xl border-2 border-dashed transition-all ${formData.location
                ? "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                : "border-gray-300 dark:border-slate-600 hover:border-green-400 dark:hover:border-green-800 text-gray-500 dark:text-slate-400"
                }`}
            >
              <MapIcon size={24} className={formData.location ? "text-green-600" : ""} />
              <div className="text-left">
                <span className="font-bold block">
                  {formData.location ? "Location Pinned Successfully!" : "Pin Store Location on Map"}
                </span>
                {formData.location && (
                  <span className="text-[10px] uppercase opacity-60 tracking-widest">
                    LAT: {formData.location.lat.toFixed(4)} | LNG: {formData.location.lng.toFixed(4)}
                  </span>
                )}
              </div>
            </button>
          </div>

          {isMapOpen && (
            <Suspense fallback={null}>
              <LocationModal
                isOpen={isMapOpen}
                onClose={() => setIsMapOpen(false)}
                onSelectLocation={(loc) => setFormData(prev => ({ ...prev, location: loc }))}
              />
            </Suspense>
          )}

          <div className="flex justify-end pt-4 border-t border-gray-50 dark:border-slate-700 transition-colors">
            <button
              type="submit"
              disabled={loading}
              className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700 transition flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save size={20} />
              )}
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SellerSettings;
