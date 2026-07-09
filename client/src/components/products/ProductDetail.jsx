import { useContext } from "react";
import { ShoppingCart } from "lucide-react";
import CartContext from "../../context/CartContext";

function ProductDetail({ product }) {
  const { addToCart } = useContext(CartContext);

  return (
    <div>
      <h2>{product.name}</h2>
      <p>₹ {product.price}</p>

      <button
        onClick={() => {
          console.log("🔵 BUTTON CLICKED:", product);
          addToCart(product);
        }}
        className="flex items-center gap-2"
      >
        <ShoppingCart size={18} />
        Add to Cart
      </button>
    </div>
  );
}

export default ProductDetail;
