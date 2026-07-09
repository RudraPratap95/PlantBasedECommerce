import { useState, useEffect, useContext, useRef } from "react";
import { ChevronRight, ChevronLeft, MapPin, Home, Briefcase, Truck, Store, Loader, InfoIcon, CheckCircle } from "lucide-react";
import CartContext from "../../context/CartContext";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

// Fetch delivery fee from backend given user pincode + seller coords
const fetchDeliveryFee = async (pincode, sellerLat, sellerLng) => {
  const res = await fetch(`${BASE_URL}/api/location/delivery-fee`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ userPincode: pincode, sellerLat, sellerLng }),
  });
  const json = await res.json();
  return json.data; // { fee, distanceKm, fallback }
};

// Returns a colour + label based on the fee tier
const getFeeLabel = (fee) => {
  if (fee === 0)   return { colour: "text-green-600", label: "FREE" };
  if (fee <= 30)   return { colour: "text-green-500", label: `₹${fee}` };
  if (fee <= 50)   return { colour: "text-yellow-600", label: `₹${fee}` };
  if (fee <= 80)   return { colour: "text-orange-600", label: `₹${fee}` };
  return           { colour: "text-red-600", label: `₹${fee}` };
};

const PINCODE_RE = /^\d{6}$/;

const AddressStep = ({
  formData,
  setFormData,
  errors,
  savedAddresses,
  cartItems,        // to get seller location from first cart item
  handleNextStep,
  handleBackStep,
  onDeliveryFeeChange, // (fee, distanceKm) => void — updates parent
}) => {
  const { deliveryType, setDeliveryType } = useContext(CartContext);
  const [showAddressBook, setShowAddressBook] = useState(false);
  const [feeLoading, setFeeLoading] = useState(false);
  const [feeInfo, setFeeInfo] = useState(null); // { fee, distanceKm, fallback }
  const [pincodeError, setPincodeError] = useState("");
  const debounceRef = useRef(null);

  const applyAddress = (addr) => {
    setFormData({
      ...formData,
      name: addr.name || "",
      email: addr.email || "",
      phone: addr.phone || "",
      address: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      pincode: addr.zip || "",
    });
    setShowAddressBook(false);
  };

  // Returns seller coordinates from the first cart item. Handles [0,0] gracefully.
  const getSellerCoords = () => {
    const firstItem = cartItems?.[0];
    // Try sellerLocation first (explicitly set), then fall back to product.location.coordinates
    const lat = firstItem?.sellerLocation?.lat
      ?? firstItem?.location?.coordinates?.[1];
    const lng = firstItem?.sellerLocation?.lng
      ?? firstItem?.location?.coordinates?.[0];
    // null/undefined means "not set"; 0 is falsy but could be valid, so use == null check
    if (lat == null || lng == null) return null;
    // Reject [0, 0] — means no GPS was ever stored
    if (lat === 0 && lng === 0) return null;
    return { lat, lng };
  };

  // Shared helper: fetch and update delivery fee from pincode + seller coords
  const recalculateFee = async (pincode) => {
    setPincodeError("");

    if (!pincode || pincode.length < 6) {
      return; // Don't call API yet — keep last known fee
    }
    if (!PINCODE_RE.test(pincode)) {
      setPincodeError("Pincode must be exactly 6 digits.");
      onDeliveryFeeChange(80, null);
      return;
    }

    const coords = getSellerCoords();
    if (!coords) {
      // No valid seller GPS — use the fallback API path (Nominatim will still resolve the pincode)
      // We'll still call the API but pass a central India fallback as seller
      setFeeLoading(true);
      try {
        const data = await fetchDeliveryFee(pincode, 22.9734, 78.6569); // geographic center of India
        setFeeInfo({ ...data, fallback: true });
        onDeliveryFeeChange(data.fee, null);
      } catch {
        onDeliveryFeeChange(80, null);
      } finally {
        setFeeLoading(false);
      }
      return;
    }

    setFeeLoading(true);
    try {
      const data = await fetchDeliveryFee(pincode, coords.lat, coords.lng);
      setFeeInfo(data);
      onDeliveryFeeChange(data.fee, data.distanceKm);
    } catch {
      onDeliveryFeeChange(80, null);
    } finally {
      setFeeLoading(false);
    }
  };

  // Called when user picks Home Delivery — calculates fee immediately
  const handleSelectHome = async () => {
    setDeliveryType("home");
    await recalculateFee(formData.pincode);
  };

  // Re-calculate fee when pincode changes (with 800ms debounce)
  useEffect(() => {
    if (deliveryType !== "home") return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      recalculateFee(formData.pincode);
    }, 800);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.pincode, deliveryType]);

  const handleSelectPickup = () => {
    setDeliveryType("pickup");
    setFeeInfo(null);
    setPincodeError("");
    onDeliveryFeeChange(0, null);
  };

  const feeLabel = feeInfo ? getFeeLabel(feeInfo.fee) : null;

  return (
    <div className="p-4 md:p-6 space-y-4 animate-fadeIn">

      {/* Saved Addresses */}
      {savedAddresses.length > 0 && (
        <div className="mb-2">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-gray-500 dark:text-slate-400 uppercase flex items-center gap-2 transition-colors">
              <MapPin size={15} /> Saved Addresses
            </h3>
            <button
              onClick={() => setShowAddressBook(!showAddressBook)}
              className="text-sm text-green-600 font-bold hover:underline"
            >
              {showAddressBook ? "Hide" : "Load Saved Address"}
            </button>
          </div>

          {showAddressBook && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 animate-fadeIn">
              {savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  onClick={() => applyAddress(addr)}
                  className="border border-green-100 bg-green-50 dark:bg-green-900/20 dark:border-green-900/40 p-3 rounded-lg cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/30 hover:border-green-300 transition group"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 mb-1">
                      {addr.type === "Home" ? (
                        <Home size={14} className="text-green-600" />
                      ) : (
                        <Briefcase size={14} className="text-blue-600" />
                      )}
                      <span className="font-bold text-xs uppercase text-gray-700 dark:text-slate-200 transition-colors">{addr.type}</span>
                    </div>
                    <div className="w-4 h-4 rounded-full border border-green-600 flex items-center justify-center bg-white dark:bg-slate-800 group-hover:bg-green-600 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-white dark:bg-slate-800 opacity-0 group-hover:opacity-100 transition-colors" />
                    </div>
                  </div>
                  <p className="font-bold text-sm text-gray-800 dark:text-white transition-colors">{addr.name}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 truncate transition-colors">{addr.street}, {addr.city}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Address Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Full Name</label>
          <input
            type="text"
            className={`w-full p-3 rounded-lg border ${errors.name ? "border-red-500" : "border-gray-200 dark:border-slate-600"} focus:ring-2 focus:ring-green-500 outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-colors`}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="John Doe"
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Phone Number</label>
          <input
            type="text"
            className={`w-full p-3 rounded-lg border ${errors.phone ? "border-red-500" : "border-gray-200 dark:border-slate-600"} focus:ring-2 focus:ring-green-500 outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-colors`}
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, "") })}
            placeholder="9876543210"
            maxLength={10}
          />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Email Address</label>
          <input
            type="email"
            className={`w-full p-3 rounded-lg border ${errors.email ? "border-red-500" : "border-gray-200 dark:border-slate-600"} focus:ring-2 focus:ring-green-500 outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-colors`}
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="john@example.com"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Street Address</label>
          <input
            type="text"
            className={`w-full p-3 rounded-lg border ${errors.address ? "border-red-500" : "border-gray-200 dark:border-slate-600"} focus:ring-2 focus:ring-green-500 outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-colors`}
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="Flat No, Building, Area"
          />
          {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">City</label>
          <input
            type="text"
            className={`w-full p-3 rounded-lg border ${errors.city ? "border-red-500" : "border-gray-200 dark:border-slate-600"} focus:ring-2 focus:ring-green-500 outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-colors`}
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            placeholder="Mumbai"
          />
          {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">State</label>
          <input
            type="text"
            className={`w-full p-3 rounded-lg border ${errors.state ? "border-red-500" : "border-gray-200 dark:border-slate-600"} focus:ring-2 focus:ring-green-500 outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-colors`}
            value={formData.state}
            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            placeholder="Maharashtra"
          />
          {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1 transition-colors">Pincode</label>
          <input
            type="text"
            className={`w-full p-3 rounded-lg border ${(errors.pincode || pincodeError) ? "border-red-500" : "border-gray-200 dark:border-slate-600"} focus:ring-2 focus:ring-green-500 outline-none bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 transition-colors`}
            value={formData.pincode}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "");
              setFormData({ ...formData, pincode: val });
              if (val.length === 6) setPincodeError("");
            }}
            placeholder="400001"
            maxLength={6}
          />
          {(errors.pincode || pincodeError) && <p className="text-red-500 text-xs mt-1">{errors.pincode || pincodeError}</p>}
          {formData.pincode?.length === 6 && !pincodeError && !errors.pincode && (
            <p className="text-green-600 text-xs mt-1 flex items-center gap-1">
              <CheckCircle size={11} /> Valid pincode
            </p>
          )}
        </div>
      </div>

      {/* ── Delivery Type Picker ── */}
      <div className="pt-2">
        <h3 className="text-sm font-bold text-gray-500 dark:text-slate-400 uppercase mb-3 flex items-center gap-2 transition-colors">
          <Truck size={15} /> How do you want it delivered?
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {/* Home Delivery */}
          <button
            type="button"
            onClick={handleSelectHome}
            disabled={feeLoading}
            className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${deliveryType === "home"
              ? "border-green-500 bg-green-50 dark:bg-green-900/20"
              : "border-gray-200 dark:border-slate-600 hover:border-green-200 dark:hover:border-green-700 bg-white dark:bg-slate-800"
              } disabled:opacity-60`}
          >
            <Truck size={20} className={deliveryType === "home" ? "text-green-600 mt-0.5" : "text-gray-400 dark:text-slate-500 mt-0.5"} />
            <div className="min-w-0">
              <span className="block font-bold text-gray-800 dark:text-white text-sm transition-colors">Home Delivery</span>
              {feeLoading && deliveryType !== "pickup" ? (
                <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500 mt-0.5 transition-colors">
                  <Loader size={11} className="animate-spin" /> Calculating fee…
                </span>
              ) : deliveryType === "home" && feeInfo ? (
                <span className={`text-xs font-bold mt-0.5 block ${feeLabel?.colour}`}>
                  {feeLabel?.label}
                  {feeInfo.distanceKm && !feeInfo.fallback && (
                    <span className="text-gray-500 dark:text-slate-400 font-normal"> (~{feeInfo.distanceKm} km away)</span>
                  )}
                  {feeInfo.fallback && (
                    <span className="text-gray-400 dark:text-slate-500 font-normal"> (standard rate)</span>
                  )}
                </span>
              ) : (
                <span className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 block transition-colors">
                  Fee calculated from pincode
                </span>
              )}
            </div>
          </button>

          {/* Store Pickup */}
          <button
            type="button"
            onClick={handleSelectPickup}
            className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${deliveryType === "pickup"
              ? "border-green-500 bg-green-50 dark:bg-green-900/20"
              : "border-gray-200 dark:border-slate-600 hover:border-green-200 dark:hover:border-green-700 bg-white dark:bg-slate-800"
              }`}
          >
            <Store size={20} className={deliveryType === "pickup" ? "text-green-600 mt-0.5" : "text-gray-400 dark:text-slate-500 mt-0.5"} />
            <div>
              <span className="block font-bold text-gray-800 dark:text-white text-sm transition-colors">Store Pickup</span>
              <span className="text-xs text-green-600 font-semibold mt-0.5 block">FREE</span>
            </div>
          </button>
        </div>

        {/* Fee tier legend — shown only when home delivery is selected */}
        {deliveryType === "home" && (
          <div className="mt-3 p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-100 dark:border-slate-700 transition-colors">
            <p className="text-xs font-bold text-gray-500 dark:text-slate-400 mb-2 flex items-center gap-1 transition-colors">
              <InfoIcon size={11} /> Delivery Fee Tiers
            </p>
            <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-xs text-gray-600 dark:text-slate-300 transition-colors">
              <span>≤ 3 km → <strong className="text-green-600">FREE</strong></span>
              <span>3–10 km → <strong className="text-green-500">₹30</strong></span>
              <span>10–30 km → <strong className="text-yellow-600">₹50</strong></span>
              <span>30–100 km → <strong className="text-orange-600">₹80</strong></span>
              <span>100–300 km → <strong className="text-red-500">₹120</strong></span>
              <span>300+ km → <strong className="text-red-600">₹150</strong></span>
            </div>
          </div>
        )}

        {!deliveryType && (
          <p className="text-xs text-amber-600 mt-2 font-medium">
            ⚠ Please select a delivery option to continue.
          </p>
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={handleBackStep}
          className="w-1/3 py-3 rounded-xl font-bold text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition flex items-center justify-center gap-1 transition-colors"
        >
          <ChevronLeft size={18} /> Back
        </button>
        <button
          onClick={handleNextStep}
          disabled={!deliveryType || feeLoading}
          className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition flex items-center justify-center gap-2 shadow-md hover:shadow-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {feeLoading ? <><Loader size={16} className="animate-spin" /> Calculating…</> : <>Continue to Summary <ChevronRight size={20} /></>}
        </button>
      </div>
    </div>
  );
};

export default AddressStep;
