import { createContext, useState, useEffect, useContext } from "react";
import AuthContext from "./AuthContext";
import orderService from "../services/orderService";

export const OrderContext = createContext();

export const OrderProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setOrders([]);
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getMyOrders();
      setOrders(data);
    } catch (err) {
      console.error("Failed to fetch orders", err);
      // setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const placeOrder = async (orderData) => {
    try {
      setLoading(true);
      // Map frontend data to backend schema
      const payload = {
        orderItems: orderData.items.map((item) => ({
          product: item._id || item.product, // ensure we have product ID
          name: item.name,
          image: item.imageUrl || item.image,
          price: item.price,
          qty: item.quantity,
          quantity: item.quantity // Send both just in case
        })),
        shippingAddress: {
          street: orderData.shippingDetails.address || "Pickup",
          city: orderData.shippingDetails.city || "Pickup",
          state: orderData.shippingDetails.state || "Pickup",
          zipCode: orderData.shippingDetails.pincode || "000000",
          country: orderData.shippingDetails.country || "India"
        },
        paymentMethod: orderData.paymentMethod,
        itemsPrice: orderData.subtotal,
        taxPrice: 0,
        shippingPrice: orderData.deliveryCharge,
        totalPrice: orderData.total,
        phone: orderData.shippingDetails.phone,
        email: orderData.shippingDetails.email
      };

      const newOrder = await orderService.createOrder(payload);

      // Update local state
      setOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    } catch (err) {
      console.error("Failed to place order", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <OrderContext.Provider value={{ orders, placeOrder, loading, error }}>
      {children}
    </OrderContext.Provider>
  );
};

export default OrderContext;
