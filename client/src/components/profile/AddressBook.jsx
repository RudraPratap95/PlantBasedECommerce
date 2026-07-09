import { useState, useEffect } from "react";
import authService from "../../services/authService";
import { Plus, MapPin, Edit, Trash2, Home, Briefcase, CheckCircle, User, Phone, Mail, Loader } from "lucide-react";

function AddressBook() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyAddress = {
    type: "Home",
    name: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "India",
    isDefault: false,
  };

  const [formData, setFormData] = useState(emptyAddress);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const user = await authService.getMe();
      if (user && user.addresses) {
        setAddresses(user.addresses);
      }
    } catch (error) {
      console.error("Failed to fetch addresses", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const updateBackend = async (newAddresses) => {
    try {
      setLoading(true);
      const updatedUser = await authService.updateProfile({ addresses: newAddresses });
      setAddresses(updatedUser.addresses);
      // setIsAdding(false); // Can't set this here as it might be used for delete/default too
    } catch (error) {
      console.error("Failed to update addresses", error);
      alert("Failed to save address changes.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    let newAddresses;

    if (editingId) {
      // Edit existing address
      newAddresses = addresses.map(addr =>
        addr._id === editingId ? { ...formData, _id: editingId } : addr
      );
    } else {
      // Add new address
      newAddresses = [...addresses, formData];
    }

    await updateBackend(newAddresses);
    setFormData(emptyAddress);
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (address) => {
    setFormData(address);
    setEditingId(address._id); // Use _id from backend
    setIsAdding(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this address?")) {
      const newAddresses = addresses.filter(addr => addr._id !== id);
      await updateBackend(newAddresses);
    }
  };

  const handleSetDefault = async (id) => {
    const newAddresses = addresses.map(addr => ({
      ...addr,
      isDefault: addr._id === id
    }));
    await updateBackend(newAddresses);
  };

  if (loading && addresses.length === 0 && !isAdding) {
    return <div className="flex justify-center py-10"><Loader className="animate-spin text-green-600" /></div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white transition-colors">My Addresses</h2>
        {!isAdding && (
          <button
            onClick={() => {
              setFormData(emptyAddress);
              setEditingId(null);
              setIsAdding(true);
            }}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition shadow-md"
          >
            <Plus className="w-4 h-4" />
            Add New Address
          </button>
        )}
      </div>

      {isAdding ? (
        <div className="bg-gray-50 dark:bg-slate-800/50 p-6 rounded-xl border border-gray-200 dark:border-slate-700 mb-6 animate-fadeIn transition-colors">
          <h3 className="text-lg font-semibold mb-4 text-green-800">{editingId ? "Edit Address" : "Add New Address"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">

              {/* Contact Details */}
              <div className="md:col-span-2 border-b border-gray-200 dark:border-slate-700 pb-2 mb-2 transition-colors">
                <h4 className="text-sm font-bold text-gray-500 dark:text-slate-400 uppercase transition-colors">Contact Info</h4>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 text-gray-400 dark:text-slate-500 w-4 h-4 transition-colors" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 text-gray-400 dark:text-slate-500 w-4 h-4 transition-colors" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="9876543210"
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                    required
                    maxLength={10}
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 text-gray-400 dark:text-slate-500 w-4 h-4 transition-colors" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="john@example.com"
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Address Details */}
              <div className="md:col-span-2 border-b border-gray-200 dark:border-slate-700 pb-2 mb-2 mt-2 transition-colors">
                <h4 className="text-sm font-bold text-gray-500 dark:text-slate-400 uppercase transition-colors">Location Details</h4>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Address Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="flex items-end mb-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={formData.isDefault}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                  />
                  <span className="text-gray-700 dark:text-slate-200 font-medium transition-colors">Set as Default Address</span>
                </label>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Street Address</label>
                <input
                  type="text"
                  name="street"
                  value={formData.street}
                  onChange={handleInputChange}
                  placeholder="e.g. 123 Green St, Sector 4"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">State</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Pincode</label>
                <input
                  type="text"
                  name="zip"
                  value={formData.zip}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                  required
                  maxLength={6}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Country</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                  readOnly
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingId(null);
                }}
                className="px-4 py-2 text-gray-600 dark:text-slate-300 hover:text-gray-800 dark:text-white font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold transition shadow-md disabled:bg-gray-400"
              >
                {loading ? "Saving..." : (editingId ? "Update Address" : "Save Address")}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {addresses.length === 0 && !isAdding && (
        <div className="text-center py-10 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-gray-300 dark:border-slate-600 transition-colors">
          <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-600 dark:text-slate-300 transition-colors">No addresses saved yet</h3>
          <p className="text-gray-400 dark:text-slate-500 text-sm transition-colors">Add an address to speed up checkout</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {addresses.map((addr) => (
          <div
            key={addr._id || addr.id}
            className={`border rounded-xl p-5 relative group transition-all ${addr.isDefault ? "border-green-200 bg-green-50/50 shadow-sm" : "border-gray-200 dark:border-slate-700 hover:border-green-200 hover:shadow-md"
              }`}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                {addr.type === "Home" ? <Home className="w-4 h-4 text-green-600" /> : <Briefcase className="w-4 h-4 text-blue-600" />}
                <span className="font-semibold text-gray-800 dark:text-white transition-colors">{addr.type}</span>
                {addr.isDefault && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-0.5">
                    <CheckCircle className="w-3 h-3" /> Default
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(addr)}
                  className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-full transition"
                  title="Edit"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(addr._id || addr.id)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-full transition"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mb-3">
              <p className="font-bold text-gray-800 dark:text-white text-sm transition-colors">{addr.name}</p>
              <p className="text-gray-500 dark:text-slate-400 text-xs transition-colors">{addr.email} • {addr.phone}</p>
            </div>

            <p className="text-gray-600 dark:text-slate-300 text-sm leading-relaxed mb-4 border-t border-dashed pt-2 mt-2 transition-colors">
              {addr.street} <br />
              {addr.city}, {addr.state} - {addr.zip} <br />
              {addr.country}
            </p>

            {!addr.isDefault && (
              <button
                onClick={() => handleSetDefault(addr._id || addr.id)}
                className="text-sm text-gray-500 dark:text-slate-400 hover:text-green-600 font-medium transition-colors"
              >
                Set as Default
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default AddressBook;
