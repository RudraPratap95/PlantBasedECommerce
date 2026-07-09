import { useState } from "react";
import { ChevronRight, MapPin, Home, Briefcase } from "lucide-react";

const ShippingForm = ({
  formData,
  setFormData,
  errors,
  savedAddresses,
  deliveryType,
  handleNextStep
}) => {
  const [showAddressBook, setShowAddressBook] = useState(false);

  const applyAddress = (addr) => {
    setFormData({
      ...formData,
      name: addr.name || "",
      email: addr.email || "",
      phone: addr.phone || "",
      address: addr.street || "",
      city: addr.city || "",
      pincode: addr.zip || "",
    });
    setShowAddressBook(false);
  };

  return (
    <div className="p-4 md:p-6 space-y-4 animate-fadeIn">
      {/* Saved Addresses Button */}
      {savedAddresses.length > 0 && deliveryType === "home" && (
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-gray-500 uppercase flex items-center gap-2"><MapPin size={16} /> Saved Addresses</h3>
            <button
              onClick={() => setShowAddressBook(!showAddressBook)}
              className="text-sm text-green-600 font-bold hover:underline"
            >
              {showAddressBook ? "Hide Addresses" : "Load Saved Address"}
            </button>
          </div>

          {showAddressBook && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 animate-fadeIn">
              {savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  onClick={() => applyAddress(addr)}
                  className="border border-green-100 bg-green-50 p-3 rounded-lg cursor-pointer hover:bg-green-100 hover:border-green-300 transition group"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 mb-1">
                      {addr.type === "Home" ? <Home size={14} className="text-green-600" /> : <Briefcase size={14} className="text-blue-600" />}
                      <span className="font-bold text-xs uppercase text-gray-700">{addr.type}</span>
                    </div>
                    <div className="w-4 h-4 rounded-full border border-green-600 flex items-center justify-center bg-white group-hover:bg-green-600">
                      <div className="w-2 h-2 rounded-full bg-white opacity-0 group-hover:opacity-100"></div>
                    </div>
                  </div>
                  <p className="font-bold text-sm text-gray-800">{addr.name}</p>
                  <p className="text-xs text-gray-500 truncate">{addr.street}, {addr.city}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input
            type="text"
            className={`w-full p-3 rounded-lg border ${errors.name ? 'border-red-500' : 'border-gray-200'} focus:ring-2 focus:ring-green-500 outline-none`}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="John Doe"
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
          <input
            type="text"
            className={`w-full p-3 rounded-lg border ${errors.phone ? 'border-red-500' : 'border-gray-200'} focus:ring-2 focus:ring-green-500 outline-none`}
            value={formData.phone}
            // ALlow only numbers
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setFormData({ ...formData, phone: val });
            }}
            placeholder="9876543210"
            maxLength={10}
          />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
          <input
            type="email"
            className={`w-full p-3 rounded-lg border ${errors.email ? 'border-red-500' : 'border-gray-200'} focus:ring-2 focus:ring-green-500 outline-none`}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="john@example.com"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        {deliveryType === "home" && (
          <>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                className={`w-full p-3 rounded-lg border ${errors.address ? 'border-red-500' : 'border-gray-200'} focus:ring-2 focus:ring-green-500 outline-none`}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Flat No, Building, Area"
              />
              {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input
                type="text"
                className={`w-full p-3 rounded-lg border ${errors.city ? 'border-red-500' : 'border-gray-200'} focus:ring-2 focus:ring-green-500 outline-none`}
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Mumbai"
              />
              {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              <input
                type="text"
                className={`w-full p-3 rounded-lg border ${errors.state ? 'border-red-500' : 'border-gray-200'} focus:ring-2 focus:ring-green-500 outline-none`}
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                placeholder="Maharashtra"
              />
              {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
              <input
                type="text"
                className={`w-full p-3 rounded-lg border ${errors.pincode ? 'border-red-500' : 'border-gray-200'} focus:ring-2 focus:ring-green-500 outline-none`}
                value={formData.pincode}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  setFormData({ ...formData, pincode: val });
                }}
                placeholder="400001"
                maxLength={6}
              />
              {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
            </div>
          </>
        )}
      </div>
      <button onClick={handleNextStep} className="mt-6 w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition flex items-center justify-center gap-2">
        Continue to Payment <ChevronRight size={20} />
      </button>
    </div>
  );
};

export default ShippingForm;
