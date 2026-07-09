import { createContext, useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import AuthContext from "./AuthContext";
import cartService from "../services/CartService";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [deliveryType, setDeliveryType] = useState(null); // "home" | "pickup" | null
  const [loading, setLoading] = useState(false);

  // Fetch cart when user logs in
  useEffect(() => {
    if (user && user._id) {
      fetchCart(user._id);
    } else {
      setCartItems([]); // Or load from local storage if you want guest cart persistence
    }
  }, [user]);

  const fetchCart = async (userId) => {
    try {
      setLoading(true);
      const data = await cartService.getCart(userId);
      // Backend returns { items: [{ productId: {...}, quantity: 1 }] }
      // Frontend expects [{ ...product, quantity: 1 }]
      if (data && data.items) {
        const normalizedItems = data.items
          .filter(item => item.product) // Filter out items with deleted products
          .map((item) => ({
            ...item.product,
            quantity: item.quantity,
            cartItemId: item._id, // Keep track of cart item subdoc ID
          }));
        setCartItems(normalizedItems);
      } else {
        setCartItems([]);
      }
    } catch (error) {
      console.error("Failed to fetch cart", error);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product) => {
    const userId = user?._id || user?.id;
    if (userId) {
      try {
        await cartService.addToCart(userId, product._id, 1);
        await fetchCart(userId); // Refresh cart
        toast.success("Added to cart");
      } catch (error) {
        console.error("Failed to add to cart", error);
        toast.error("Failed to add to cart");
      }
    } else {
      toast.error("Please login to add items to cart");
      navigate("/login", { state: { from: window.location.pathname } });
    }
  };

  const decreaseQty = async (id) => {
    // id is Product ID
    const item = cartItems.find((i) => i._id === id);
    if (!item) return;

    if (user && user._id) {
      if (!item.cartItemId) return;

      try {
        if (item.quantity > 1) {
          // Backend update expects Cart Item ID
          await cartService.updateCartItem(item.cartItemId, item.quantity - 1, user._id);
        } else {
          await cartService.removeFromCart(item.cartItemId, user._id);
        }
        await fetchCart(user._id);
      } catch (error) {
        console.error("Failed to update cart", error);
      }
    }
  };

  const removeFromCart = async (id) => {
    // id here is Product ID (from frontend components)
    if (user && user._id) {
      const item = cartItems.find(i => i._id === id);
      if (item && item.cartItemId) {
        try {
          await cartService.removeFromCart(item.cartItemId, user._id);
          await fetchCart(user._id);
        } catch (e) { console.error("Remove from cart failed", e); }
      } else {
        console.error("Cart item ID not found for removing product:", id);
      }
    }
  };

  const clearCart = async () => {
    setCartItems([]);
    const userId = user?._id || user?.id; // backend _id, but auth context might have it as id or _id
    if (userId) {
      try {
        await cartService.clearCart(userId);
      } catch (error) {
        console.error("Failed to clear cart backend", error);
      }
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        decreaseQty,
        removeFromCart,
        clearCart,
        deliveryType,
        setDeliveryType,
        loading
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
