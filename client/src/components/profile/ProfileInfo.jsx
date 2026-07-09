import { useState, useEffect, useContext } from "react";
import AuthContext from "../../context/AuthContext";
import authService from "../../services/authService";
import { User, Mail, Phone, MapPin, Edit2, Save, X, Loader } from "lucide-react";
import { Link } from "react-router-dom";
import AvatarUpload from "../common/AvatarUpload";

function ProfileInfo() {
  const { user, setUser } = useContext(AuthContext); // Update context when profile updates
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    avatar: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await authService.getMe();
      setProfileData(data);
      setFormData({
        name: data.fullName || "",
        email: data.email || "",
        phone: data.phone || data.phoneNo || "",
        avatar: data.avatar || "",
      });
    } catch (error) {
      console.error("Failed to fetch profile", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarUpload = (imageData) => {
    if (imageData) {
      setFormData((prev) => ({ ...prev, avatar: imageData.url }));
    }
  };

  const handleSave = async () => {
    try {
      const updatedUser = await authService.updateProfile({
        fullName: formData.name, // Mapping back to backend field
        phone: formData.phone,
        avatar: formData.avatar
        // Email is usually not editable freely without verification
      });
      setProfileData(updatedUser);
      setUser(prev => ({ ...prev, ...updatedUser })); // Update global context
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update profile", error);
      alert("Failed to update profile");
    }
  };

  const handleCancel = () => {
    if (profileData) {
      setFormData({
        name: profileData.fullName || "",
        email: profileData.email || "",
        phone: profileData.phone || "",
        avatar: profileData.avatar || "",
      });
    }
    setIsEditing(false);
  };

  if (loading) {
    return <div className="flex justify-center py-10"><Loader className="animate-spin text-green-600" /></div>;
  }

  if (!profileData) {
    return <div className="text-center py-10 text-red-500">Failed to load profile.</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors">My Profile</h2>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 text-green-600 hover:text-green-700 font-medium"
          >
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={handleCancel}
              className="flex items-center gap-1 text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:text-slate-200 font-medium transition-colors"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1 text-green-600 hover:text-green-700 font-medium"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Avatar Section */}
        <div className="w-full md:w-1/3 flex flex-col items-center">
          {isEditing ? (
            <AvatarUpload
              currentAvatar={formData.avatar}
              onUploadComplete={handleAvatarUpload}
            />
          ) : (
            <div className="w-32 h-32 rounded-full overflow-hidden mb-4 border-4 border-white shadow-lg relative bg-green-100 flex items-center justify-center">
              {formData.avatar ? (
                <img
                  src={formData.avatar}
                  alt={formData.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl font-bold text-green-700">
                  {formData.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          )}
          <h3 className="text-xl font-bold text-gray-800 dark:text-white transition-colors">
            {isEditing ? (
              <span className="text-gray-400 dark:text-slate-500 font-normal text-sm italic transition-colors">
                (Name updates in form)
              </span>
            ) : (
              formData.name
            )}
          </h3>
          <p className="text-gray-500 dark:text-slate-400 transition-colors">Member since {profileData.createdAt ? new Date(profileData.createdAt).toLocaleDateString() : 'Unknown'}</p>
        </div>

        {/* Details Section */}
        <div className="w-full md:w-2/3 grid grid-cols-1 gap-6">
          <div className={`p-4 rounded-lg transition-colors ${isEditing ? "bg-white dark:bg-slate-800 border border-green-200 dark:border-slate-600 shadow-sm" : "bg-gray-50 dark:bg-slate-800/50"}`}>
            <div className="flex items-center gap-3 mb-1 text-gray-500 dark:text-slate-400 transition-colors">
              <User className="w-4 h-4" />
              <span className="text-sm">Full Name</span>
            </div>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full font-medium text-gray-800 dark:text-white bg-transparent outline-none border-b border-gray-300 dark:border-slate-600 focus:border-green-500 py-1 transition-colors"
              />
            ) : (
              <p className="font-medium text-gray-800 dark:text-white transition-colors">{formData.name}</p>
            )}
          </div>

          <div className={`p-4 rounded-lg transition-colors ${isEditing ? "bg-white dark:bg-slate-800 border border-green-200 dark:border-slate-600 shadow-sm" : "bg-gray-50 dark:bg-slate-800/50"}`}>
            <div className="flex items-center gap-3 mb-1 text-gray-500 dark:text-slate-400 transition-colors">
              <Mail className="w-4 h-4" />
              <span className="text-sm">Email Address</span>
            </div>
            <p className="font-medium text-gray-800 dark:text-white transition-colors">{formData.email}</p>
            {isEditing && <span className="text-xs text-gray-400 dark:text-slate-500 transition-colors">(Email cannot be changed)</span>}
          </div>

          <div className={`p-4 rounded-lg transition-colors ${isEditing ? "bg-white dark:bg-slate-800 border border-green-200 dark:border-slate-600 shadow-sm" : "bg-gray-50 dark:bg-slate-800/50"}`}>
            <div className="flex items-center gap-3 mb-1 text-gray-500 dark:text-slate-400 transition-colors">
              <Phone className="w-4 h-4" />
              <span className="text-sm">Phone Number</span>
            </div>
            {isEditing ? (
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full font-medium text-gray-800 dark:text-white bg-transparent outline-none border-b border-gray-300 dark:border-slate-600 focus:border-green-500 py-1 transition-colors"
              />
            ) : (
              <p className="font-medium text-gray-800 dark:text-white transition-colors">{formData.phone || "Not set"}</p>
            )}
          </div>

          {/* Default Address Display */}
          <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-lg relative group transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-3 mb-1 text-gray-500 dark:text-slate-400 transition-colors">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">Default Address</span>
                </div>
                {profileData.addresses && profileData.addresses.find(a => a.isDefault) ? (
                  <p className="font-medium text-gray-800 dark:text-white transition-colors">
                    {profileData.addresses.find(a => a.isDefault).street}, {profileData.addresses.find(a => a.isDefault).city}, {profileData.addresses.find(a => a.isDefault).state} - {profileData.addresses.find(a => a.isDefault).zip}
                  </p>
                ) : (
                  <p className="text-gray-400 dark:text-slate-500 italic transition-colors">No default address set.</p>
                )}
              </div>
              <Link to="/profile/addresses" className="text-xs text-green-600 font-medium hover:underline">
                Manage Addresses
              </Link>
            </div>
          </div>

          {/* Seller CTA / Dashboard Link */}
          {user?.role === 'seller' ? (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800 border border-blue-200 dark:border-slate-700 p-6 rounded-xl flex justify-between items-center group hover:shadow-md transition-shadow transition-colors">
              <div>
                <h3 className="font-bold text-blue-800 text-lg mb-1">Manage Your Nursery</h3>
                <p className="text-blue-700 text-sm">Add products, track orders and view your earnings.</p>
              </div>
              <Link
                to="/seller-dashboard"
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition transform group-hover:scale-105 shadow-sm whitespace-nowrap"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : user?.role === 'admin' ? (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-slate-800 dark:to-slate-800 border border-yellow-200 dark:border-slate-700 p-6 rounded-xl flex justify-between items-center group hover:shadow-md transition-shadow transition-colors">
              <div>
                <h3 className="font-bold text-yellow-800 text-lg mb-1">Store Administration</h3>
                <p className="text-yellow-700 text-sm">Manage users, categories and site-wide settings.</p>
              </div>
              <Link
                to="/admin"
                className="bg-yellow-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-yellow-700 transition transform group-hover:scale-105 shadow-sm whitespace-nowrap"
              >
                Admin Panel
              </Link>
            </div>
          ) : user?.businessDetails?.verificationStatus === 'pending' ? (
            <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-slate-800 dark:to-slate-800 border border-amber-200 dark:border-slate-700 p-6 rounded-xl flex justify-between items-center group hover:shadow-md transition-shadow transition-colors">
              <div>
                <h3 className="font-bold text-amber-800 text-lg mb-1">Application Under Review</h3>
                <p className="text-amber-700 text-sm">Our team is reviewing your seller application. We will notify you once approved.</p>
              </div>
              <div
                className="bg-amber-100 text-amber-800 px-5 py-2.5 rounded-lg font-semibold shadow-sm whitespace-nowrap opacity-80 cursor-not-allowed"
              >
                Pending Approval
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-slate-800 dark:to-slate-800 border border-green-200 dark:border-slate-700 p-6 rounded-xl flex justify-between items-center group hover:shadow-md transition-shadow transition-colors">
              <div>
                <h3 className="font-bold text-green-800 text-lg mb-1">Want to sell your plants?</h3>
                <p className="text-green-700 text-sm">Join our marketplace and reach thousands of customers.</p>
              </div>
              <Link
                to="/become-seller"
                className="bg-green-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition transform group-hover:scale-105 shadow-sm whitespace-nowrap"
              >
                Become a Seller
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfileInfo;
