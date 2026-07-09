import { useState, useContext, lazy, Suspense } from "react";
import { Upload, CheckCircle, Store, MapPin, FileText } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import sellerService from "../services/sellerService";
import uploadService from "../services/uploadService";
import { toast } from "react-hot-toast";
import AuthContext from "../context/AuthContext";
const LocationModal = lazy(() => import("../components/common/LocationModal"));
function BecomeSellerPage() {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    businessName: "",
    description: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    location: null,
    gstNumber: "",
    panCard: "",
    document: null
  });

  const [isMapOpen, setIsMapOpen] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Pincode validation: limit to 6 digits, numbers only
    if (name === "pincode") {
      if (!/^\d*$/.test(value)) return;
      if (value.length > 6) return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const isStep1Valid = formData.businessName.trim() && formData.description.trim();
  const isStep2Valid = formData.address.trim() && formData.city.trim() && formData.state.trim() && formData.pincode.length === 6 && formData.location;
  const isStep3Valid = !!formData.document && (formData.gstNumber.trim().length > 0 || formData.panCard.trim().length > 0);
  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, document: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const loadingToast = toast.loading("Uploading documents and processing application...");

      let documentUrl = "";
      if (formData.document) {
        // Upload the document first
        const uploadResult = await uploadService.uploadSingleImage(formData.document);
        // The API wraps the response in an ApiResponse object: { success: true, data: { url: '...' }, message: '...' }
        documentUrl = uploadResult.data?.url || uploadResult.url;
      }

      const submissionData = {
        ...formData,
        document: documentUrl // Overwrite File object with URL string
      };

      await sellerService.applyBecomeSeller(submissionData);

      // We do NOT update user role here anymore, admin must verify
      toast.dismiss(loadingToast);
      // Show success modal instead of redirecting immediately
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Failed to submit seller application", error);
      toast.error(error.message || "Failed to submit application");
    }
  };


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl transition-colors">Become a NURसरी Seller</h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-slate-300 transition-colors">Join our marketplace and start selling your plants to thousands of customers.</p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-between items-center mb-8 max-w-xl mx-auto">
          {[
            { id: 1, label: "Business Details", icon: Store },
            { id: 2, label: "Address", icon: MapPin },
            { id: 3, label: "Documents", icon: FileText }
          ].map((s) => (
            <div key={s.id} className={`flex flex-col items-center transition-colors ${step === s.id ? "text-green-600 dark:text-green-400" : "text-gray-400 dark:text-slate-500"}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 border-2 transition-colors ${step >= s.id ? "border-green-600 dark:border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400" : "border-gray-300 dark:border-slate-600"}`}>
                <s.icon size={20} />
              </div>
              <span className="text-xs font-medium">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden transition-colors">
          <form onSubmit={handleSubmit} className="p-8">

            {/* Step 1: Business Details */}
            {step === 1 && (
              <div className="space-y-6 animate-slideUp">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2 transition-colors">
                  <Store className="text-green-600 dark:text-green-400" /> Business Information
                </h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">Nursery / Business Name</label>
                  <input
                    type="text"
                    name="businessName"
                    required
                    value={formData.businessName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-colors"
                    placeholder="e.g. Green Valley Nursery"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">Description</label>
                  <textarea
                    name="description"
                    rows="4"
                    required
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-colors"
                    placeholder="Tell us about your nursery..."
                  />
                </div>
                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={!isStep1Valid}
                    className={`px-6 py-2 rounded-lg font-medium transition ${isStep1Valid
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : "bg-gray-300 dark:bg-slate-700 text-gray-500 dark:text-slate-500 cursor-not-allowed"
                      }`}
                  >
                    Next: Address
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Address */}
            {step === 2 && (
              <div className="space-y-6 animate-slideUp">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2 transition-colors">
                  <MapPin className="text-green-600 dark:text-green-400" /> Nursery Location
                </h2>
                <div className="pb-4 border-b border-gray-100 dark:border-slate-700 transition-colors">
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2 transition-colors">Pin Your Nursery on Map *</label>
                  <button
                    type="button"
                    onClick={() => setIsMapOpen(true)}
                    className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl border-2 border-dashed transition-all ${formData.location
                      ? "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                      : "border-gray-300 dark:border-slate-600 hover:border-green-400 dark:hover:border-green-800 text-gray-500 dark:text-slate-400"
                      }`}
                  >
                    <MapPin size={24} className={formData.location ? "text-green-600" : ""} />
                    <span className="font-bold">
                      {formData.location ? "Location Pinned Successfully!" : "Open Map to Pin Location"}
                    </span>
                  </button>
                  {formData.location && (
                    <p className="mt-2 text-[10px] text-gray-400 dark:text-slate-400 text-center uppercase tracking-widest bg-green-100 dark:bg-green-900/40 py-1 rounded inline-block px-2 transition-colors">
                      LAT: {formData.location.lat.toFixed(4)} | LNG: {formData.location.lng.toFixed(4)}
                    </p>
                  )}
                </div>

                <div className={!formData.location ? "opacity-50 pointer-events-none transition-opacity" : "transition-opacity"}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">Street Address</label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-colors"
                    placeholder="Enter full address"
                  />
                </div>
                <div className={`grid grid-cols-2 gap-4 ${!formData.location ? "opacity-50 pointer-events-none transition-opacity" : "transition-opacity"}`}>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">City</label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">State</label>
                    <input
                      type="text"
                      name="state"
                      required
                      value={formData.state}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-colors"
                    />
                  </div>
                </div>
                <div className={!formData.location ? "opacity-50 pointer-events-none transition-opacity" : "transition-opacity"}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">Pincode</label>
                  <input
                    type="text"
                    name="pincode"
                    required
                    value={formData.pincode}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-colors"
                  />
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

                <div className="flex justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-gray-600 dark:text-slate-300 font-medium hover:text-gray-800 dark:hover:text-white transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={!isStep2Valid}
                    className={`px-6 py-2 rounded-lg font-medium transition ${isStep2Valid
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : "bg-gray-300 dark:bg-slate-700 text-gray-500 dark:text-slate-500 cursor-not-allowed"
                      }`}
                  >
                    Next: Documents
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Documents */}
            {step === 3 && (
              <div className="space-y-6 animate-slideUp">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2 transition-colors">
                  <FileText className="text-green-600 dark:text-green-400" /> Verification Documents
                </h2>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">
                    GST Number <span className="text-gray-400 dark:text-slate-500 font-normal">(Required if no PAN)</span>
                  </label>
                  <input
                    type="text"
                    name="gstNumber"
                    value={formData.gstNumber}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none uppercase transition-colors"
                    placeholder="e.g. 22AAAAA0000A1Z5"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">Helps in faster verification and claiming input tax credit.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1 transition-colors">
                    PAN Card Number <span className="text-gray-400 dark:text-slate-500 font-normal">(Required if no GST)</span>
                  </label>
                  <input
                    type="text"
                    name="panCard"
                    value={formData.panCard}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none uppercase transition-colors"
                    placeholder="e.g. ABCDE1234F"
                    required={!formData.gstNumber}
                  />
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-sm text-blue-800 dark:text-blue-300 flex flex-col gap-1 transition-colors">
                  <p><strong>Mandatory:</strong> Please provide either your GST number OR your PAN card number.</p>
                  <p>You must also upload a valid business proof document (GST Certificate, Nursery License, or PAN Card image).</p>
                </div>

                <div className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-xl p-8 text-center hover:border-green-500 transition cursor-pointer bg-gray-50 dark:bg-slate-700/50">
                  <input
                    type="file"
                    id="doc-upload"
                    className="hidden"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.png"
                  />
                  <label htmlFor="doc-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 dark:text-slate-300 font-medium transition-colors">{formData.document ? formData.document.name : "Click to upload document"}</p>
                    <p className="text-gray-400 dark:text-slate-500 text-sm mt-1 transition-colors">PDF, JPG or PNG (Max 5MB)</p>
                  </label>
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-gray-600 dark:text-slate-300 font-medium hover:text-gray-800 dark:hover:text-white transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={!isStep3Valid}
                    className={`px-8 py-3 rounded-lg font-bold transition shadow-lg transform ${isStep3Valid
                      ? "bg-green-600 text-white hover:bg-green-700 hover:shadow-xl hover:-translate-y-0.5"
                      : "bg-gray-300 dark:bg-slate-700 text-gray-500 dark:text-slate-500 cursor-not-allowed shadow-none"
                      }`}
                  >
                    Submit Application
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl transform transition-all animate-scaleIn transition-colors">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-6 transition-colors">
              <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 transition-colors">Application Received!</h3>
            <p className="text-gray-600 dark:text-slate-300 mb-8 leading-relaxed transition-colors">
              Thank you for applying to become a seller! Our team will review your details and documents shortly. You will be notified once approved.
            </p>

            <button
              onClick={() => navigate("/profile")}
              className="w-full bg-green-600 text-white font-bold py-3 px-6 rounded-xl hover:bg-green-700 transition duration-200"
            >
              Go to Profile
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default BecomeSellerPage;
