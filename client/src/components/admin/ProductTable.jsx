import { useState, useEffect } from "react";
import productService from "../../services/productService";
import { Edit2, Trash2, Search, Plus, Package } from "lucide-react";
import toast from "react-hot-toast";

function ProductTable({ onEdit, onAdd, sellerOnly = false }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchProducts();
  }, [sellerOnly]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = sellerOnly
        ? await productService.getSellerProducts()
        : await productService.getAllProducts();

      const data = Array.isArray(response) ? response : (response.products || []);
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products", error);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await productService.deleteProduct(id);
      toast.success("Product deleted successfully");
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (error) {
      console.error("Failed to delete product", error);
      toast.error("Failed to delete product");
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-8 text-center text-gray-500 dark:text-slate-400 transition-colors">Loading products...</div>;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
      <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4 transition-colors">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white transition-colors">Product Catalog</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400 transition-colors">{products.length} products total</p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-2.5 text-gray-400 dark:text-slate-500 w-4 h-4 transition-colors" />
            <input
              type="text"
              placeholder="Search products..."
              className="pl-9 pr-4 py-2 border dark:border-slate-600 rounded-lg text-sm w-full focus:ring-2 focus:ring-green-500 outline-none bg-transparent dark:text-white dark:placeholder-slate-400 transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-800 transition"
          >
            <Plus size={16} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 dark:bg-slate-700/50 text-gray-600 dark:text-slate-300 font-medium border-b dark:border-slate-700 transition-colors">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50 transition-colors">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-gray-400 dark:text-slate-500 transition-colors">No products found.</td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center overflow-hidden border border-emerald-100 dark:border-emerald-900/50 transition-colors">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package className="text-emerald-300 dark:text-emerald-500 w-5 h-5 transition-colors" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-800 dark:text-white transition-colors">{product.name}</div>
                        <div className="text-xs text-gray-400 dark:text-slate-500 transition-colors">ID: {product._id.slice(-6).toUpperCase()}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-gray-500 dark:text-slate-400 transition-colors">
                    {product.categories && product.categories.length > 0
                      ? product.categories.map(c => c.name || c).join(", ")
                      : product.category?.name || "Uncategorized"}
                  </td>
                  <td className="p-4 font-bold text-gray-800 dark:text-white transition-colors">₹{product.price}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-md text-xs font-bold transition-colors ${product.stock > 10 ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400" : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
                      }`}>
                      {product.stock} in stock
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => onEdit(product)}
                        className="p-2 text-blue-400 dark:text-blue-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="p-2 text-red-400 dark:text-red-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ProductTable;
