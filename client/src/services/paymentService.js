import api from "./api";

const createRazorpayOrder = async (orderId) => {
  const response = await api("/payment/create-order", {
    method: "POST",
    body: JSON.stringify({ orderId })
  });
  return response;
};

const verifyPayment = async (paymentData) => {
  const response = await api("/payment/verify", {
    method: "POST",
    body: JSON.stringify(paymentData)
  });
  return response;
};

const getPaymentStatus = async (orderId) => {
  const response = await api(`/payment/status/${orderId}`);
  return response;
};

// Helper to load Razorpay script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

export default {
  createRazorpayOrder,
  verifyPayment,
  getPaymentStatus,
  loadRazorpayScript,
};
