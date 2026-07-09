import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ProductTable from "./ProductTable";
import ProductForm from "./ProductForm";
import productService from "../../services/productService";
import toast from "react-hot-toast";

function SellerProducts() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    if (id) {
      fetchProductForEdit(id);
    } else {
      setShowForm(false);
      setEditingProduct(null);
    }
  }, [id]);

  const fetchProductForEdit = async (productId) => {
    try {
      // We need getProductById method in productService
      // Assuming it exists or getProduct(id) exists
      const data = await productService.getProductById(productId);
      setEditingProduct(data);
      setShowForm(true);
    } catch (error) {
      console.error("Failed to fetch product", error);
      toast.error("Product not found");
      navigate("/seller-dashboard/products");
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleSave = () => {
    setShowForm(false);
    // ProductTable handles its own re-fetch via useEffect on initial load, 
    // but we might want to trigger a refresh here.
    // For now, simpler: reload the page or force re-mount.
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Manage My Products</h1>
      </div>

      {showForm ? (
        <ProductForm
          product={editingProduct}
          onClose={() => setShowForm(false)}
          onSave={handleSave}
        />
      ) : (
        <ProductTable onEdit={handleEdit} onAdd={handleAdd} sellerOnly={true} />
      )}
    </div>
  );
}

export default SellerProducts;
