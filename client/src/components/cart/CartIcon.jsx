import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import CartContext from "../../context/CartContext";

function CartIcon() {
  const { cartItems } = useContext(CartContext);
  const [animate, setAnimate] = useState(false);

  const totalQty = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // Trigger animation when cart changes
  useEffect(() => {
    if (totalQty > 0) {
      setAnimate(true);
      const timer = setTimeout(
        () => setAnimate(false),
        300
      );
      return () => clearTimeout(timer);
    }
  }, [totalQty]);

  return (
    <Link to="/cart" className="relative group p-2 hover:bg-green-50 rounded-full transition-colors">
      {/* CART ICON */}
      <ShoppingCart
        className={`h-6 w-6 text-green-800 transition-transform duration-300 ${animate ? "scale-110" : ""}`}
      />

      {/* BADGE */}
      {totalQty > 0 && (
        <span
          className={`absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full px-2 py-0.5
          ${animate ? "scale-125" : "scale-100"} transition-transform duration-300`}
        >
          {totalQty}
        </span>
      )}
    </Link>
  );
}

export default CartIcon;
