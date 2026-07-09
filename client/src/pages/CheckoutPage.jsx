import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

import CartContext from "../context/CartContext";
import OrderContext from "../context/OrderContext";
import authService from "../services/authService";
import paymentService from "../services/paymentService";

// Step Components
import StepIndicator from "../components/checkout/StepIndicator";
import QuantityStep from "../components/checkout/QuantityStep";
import AddressStep from "../components/checkout/AddressStep";
import CostSummaryStep from "../components/checkout/CostSummaryStep";
import PaymentOptions from "../components/checkout/PaymentOptions";
import OrderSummary from "../components/checkout/OrderSummary";

const STEPS = {
  QUANTITY: 1,
  ADDRESS: 2,
  SUMMARY: 3,
  PAYMENT: 4,
};


function CheckoutPage() {
  const { cartItems, deliveryType, clearCart } = useContext(CartContext);
  const { placeOrder } = useContext(OrderContext);
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(STEPS.QUANTITY);
  const [loading, setLoading] = useState(false);
  const [deliveryCharge, setDeliveryCharge] = useState(0); // updated dynamically by AddressStep
  const [deliveryDistanceKm, setDeliveryDistanceKm] = useState(null); // km from pincode to seller

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });

  const [savedAddresses, setSavedAddresses] = useState([]);

  useEffect(() => {
    const fetchSavedAddresses = async () => {
      try {
        const user = await authService.getMe();
        if (user && user.addresses) {
          setSavedAddresses(user.addresses);
        }
      } catch (error) {
        console.error("Failed to fetch saved addresses", error);
      }
    };
    fetchSavedAddresses();
  }, []);

  const [paymentMethod, setPaymentMethod] = useState("card");
  const [errors, setErrors] = useState({});

  /* ================= CALCULATIONS ================= */
  const subtotal = cartItems.reduce((sum, item) => {
    const discount = item.discountPercentage || 0;
    const currentPrice = discount > 0 ? Math.round(item.price * (1 - discount / 100)) : item.price;
    return sum + currentPrice * item.quantity;
  }, 0);
  // deliveryCharge is set dynamically via onDeliveryFeeChange from AddressStep
  const total = subtotal + deliveryCharge;

  /* ================= VALIDATION ================= */
  const validateAddress = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Valid email is required";
    if (!formData.phone.trim() || !/^\d{10}$/.test(formData.phone))
      newErrors.phone = "Valid 10-digit phone number is required";
    if (deliveryType === "home") {
      if (!formData.address.trim()) newErrors.address = "Address is required";
      if (!formData.city.trim()) newErrors.city = "City is required";
      if (!formData.state.trim()) newErrors.state = "State is required";
      if (!formData.pincode.trim() || !/^\d{6}$/.test(formData.pincode))
        newErrors.pincode = "Valid 6-digit pincode is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ================= AUTO-SAVE ADDRESS ================= */
  const saveAddressToProfile = async () => {
    try {
      // Don't save if address fields are empty
      if (!formData.address || !formData.city || !formData.pincode) return;

      // Avoid duplicates — skip if same pincode already saved
      const alreadySaved = savedAddresses.some(
        (a) => a.zip === formData.pincode && a.street === formData.address
      );
      if (alreadySaved) return;

      await authService.addAddress({
        type: "Home",
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        street: formData.address,
        city: formData.city,
        state: formData.state,
        zip: formData.pincode,
        country: formData.country || "India",
      });
      // Refresh saved addresses silently
      const user = await authService.getMe();
      if (user?.addresses) setSavedAddresses(user.addresses);
    } catch (err) {
      console.error("Address auto-save failed:", err?.message || err);
      // Silently fail — don't block checkout
    }
  };

  /* ================= NAVIGATION ================= */
  const handleNextStep = () => {
    if (currentStep === STEPS.QUANTITY) {
      if (cartItems.length === 0) {
        toast.error("Your cart is empty!");
        return;
      }
      setCurrentStep(STEPS.ADDRESS);
    } else if (currentStep === STEPS.ADDRESS) {
      if (validateAddress()) {
        saveAddressToProfile(); // fire-and-forget
        setCurrentStep(STEPS.SUMMARY);
      }
    } else if (currentStep === STEPS.SUMMARY) {
      setCurrentStep(STEPS.PAYMENT);

    }
  };

  const handleBackStep = () => {
    if (currentStep === STEPS.ADDRESS) setCurrentStep(STEPS.QUANTITY);
    if (currentStep === STEPS.SUMMARY) setCurrentStep(STEPS.ADDRESS);
    if (currentStep === STEPS.PAYMENT) setCurrentStep(STEPS.SUMMARY);
  };

  /* ================= PLACE ORDER ================= */
  const handlePlaceOrder = async () => {
    try {
      setLoading(true);

      // 1. Create Order in Database
      const newOrder = await placeOrder({
        items: cartItems,
        deliveryType,
        paymentMethod,
        subtotal,
        deliveryCharge,
        total,
        shippingDetails: formData,
      });

      if (!newOrder) throw new Error("Failed to create order");

      // 2. Handle COD or QR (non-online payment)
      if (paymentMethod === "cod" || paymentMethod === "qr") {
        clearCart();
        toast.success(
          paymentMethod === "qr"
            ? "Order Placed! Verify payment with seller."
            : "Order Placed Successfully!"
        );
        navigate("/order-confirmation", {
          state: { deliveryType, orderId: newOrder._id },
        });
        return;
      }

      // 3. Load Razorpay SDK
      const isScriptLoaded = await paymentService.loadRazorpayScript();
      if (!isScriptLoaded) {
        toast.error("Razorpay SDK failed to load. Check your connection.");
        setLoading(false);
        return;
      }

      // 4. Create Razorpay Order
      const { order: razorpayOrder, key } = await paymentService.createRazorpayOrder(newOrder._id);

      const options = {
        key,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "NURसरी Store",
        description: "Plant Purchase",
        order_id: razorpayOrder.id,
        handler: async function (response) {
          try {
            const verificationResult = await paymentService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: newOrder._id,
            });

            if (verificationResult.success) {
              clearCart();
              toast.success("Payment Successful! 🎉");
              navigate("/order-confirmation", {
                state: { deliveryType, orderId: newOrder._id },
              });
            } else {
              toast.error("Payment Verification Failed");
              navigate("/profile/orders");
            }
          } catch (error) {
            console.error("Payment verification error", error);
            toast.error("Payment verification failed");
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: "#16a34a" },
        modal: {
          ondismiss: function () {
            toast.error("Payment Cancelled");
            setLoading(false);
          },
        },
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.on("payment.failed", function (response) {
        toast.error(response.error.description);
        setLoading(false);
      });
      rzp1.open();
    } catch (error) {
      console.error("Failed to place order", error);
      toast.error(error.message || "Failed to place order.");
      setLoading(false);
    }
  };

  /* ================= RENDER ================= */
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-8 px-4 md:py-12 transition-colors duration-300">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-8">

        {/* LEFT: STEPS FORM */}
        <div className="lg:col-span-2 space-y-6">
          <StepIndicator currentStep={currentStep} />

          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">

            {currentStep === STEPS.QUANTITY && (
              <QuantityStep
                cartItems={cartItems}
                subtotal={subtotal}
                handleNextStep={handleNextStep}
              />
            )}

            {currentStep === STEPS.ADDRESS && (
              <AddressStep
                formData={formData}
                setFormData={setFormData}
                errors={errors}
                savedAddresses={savedAddresses}
                cartItems={cartItems}
                handleNextStep={handleNextStep}
                handleBackStep={handleBackStep}
                onDeliveryFeeChange={(fee, distanceKm) => {
                  setDeliveryCharge(fee);
                  setDeliveryDistanceKm(distanceKm ?? null);
                }}
              />
            )}

            {currentStep === STEPS.SUMMARY && (
              <CostSummaryStep
                cartItems={cartItems}
                formData={formData}
                subtotal={subtotal}
                deliveryCharge={deliveryCharge}
                deliveryDistanceKm={deliveryDistanceKm}
                total={total}
                deliveryType={deliveryType}
                handleNextStep={handleNextStep}
                handleBackStep={handleBackStep}
              />
            )}

            {currentStep === STEPS.PAYMENT && (
              <PaymentOptions
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                total={total}
                loading={loading}
                handlePlaceOrder={handlePlaceOrder}
                handleBackStep={handleBackStep}
              />
            )}
          </div>
        </div>

        {/* RIGHT: ORDER SUMMARY SIDEBAR */}
        <div className="lg:col-span-1">
          <OrderSummary
            cartItems={cartItems}
            subtotal={subtotal}
            deliveryCharge={deliveryCharge}
            total={total}
          />
        </div>

      </div>
    </div>
  );
}

export default CheckoutPage;
