import { useState, useEffect } from "react";
import productService from "../../services/productService";
import categoryService from "../../services/categoryService";
import { X, Save, ArrowLeft, Package, Plus, Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import ImageUpload from "../common/ImageUpload";

function ProductForm({ product, onClose, onSave }) {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const isEdit = !!product;

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    discountPercentage: 0,
    categories: [], // Changed from category to categories
    subCategories: [],
    images: [],
    careInstructions: "",
    sunlight: "",
    watering: "",
    benefits: []
  });

  const [newBenefit, setNewBenefit] = useState("");

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      setFormData({
        ...product,
        // Support both old 'category' and new 'categories' field
        categories: product.categories?.map(c => c._id || c) ||
          (product.category ? [product.category?._id || product.category] : []),
        subCategories: product.subCategories?.map(s => s._id || s) || [],
        price: product.price?.toString() || "",
        stock: product.stock?.toString() || "",
        discountPercentage: product.discountPercentage || 0,
        images: product.images || (product.imageUrl ? [product.imageUrl] : []),
        benefits: Array.isArray(product.benefits) ? [...product.benefits] : [],
        description: product.description || "",
        name: product.name || "",
        sunlight: product.sunlight || "",
        watering: product.watering || "",
        careInstructions: product.careInstructions || ""
      });
    }
  }, [product, isEdit]);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAllCategories();
      setCategories(data);
      const subData = await categoryService.getAllSubCategories();
      setSubCategories(subData);
    } catch (error) {
      console.error("Failed to fetch categories/subcategories", error);
      toast.error("Failed to load categories");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryToggle = (categoryId) => {
    setFormData(prev => {
      const categories = prev.categories.includes(categoryId)
        ? prev.categories.filter(id => id !== categoryId)
        : [...prev.categories, categoryId];

      // Also filter out subcategories that no longer belong to selected categories
      const validSubCategoryIds = subCategories
        .filter(sub => categories.includes(sub.category?._id || sub.category))
        .map(sub => sub._id);

      const updatedSubCategories = prev.subCategories.filter(id => validSubCategoryIds.includes(id));

      return { ...prev, categories, subCategories: updatedSubCategories };
    });
  };

  const handleSubCategoryToggle = (subCategoryId) => {
    setFormData(prev => {
      const subCategories = prev.subCategories.includes(subCategoryId)
        ? prev.subCategories.filter(id => id !== subCategoryId)
        : [...prev.subCategories, subCategoryId];
      return { ...prev, subCategories };
    });
  };

  const handleImagesChange = (imageUrls) => {
    setFormData((prev) => ({ ...prev, images: imageUrls }));
  };

  const handleAddBenefit = () => {
    if (newBenefit.trim()) {
      setFormData((prev) => ({
        ...prev,
        benefits: [...prev.benefits, newBenefit.trim()],
      }));
      setNewBenefit("");
    }
  };

  const handleRemoveBenefit = (index) => {
    setFormData((prev) => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.images.length === 0) {
      toast.error("Please upload at least one product image");
      return;
    }

    if (formData.categories.length === 0) {
      toast.error("Please select at least one category");
      return;
    }

    try {
      setLoading(true);
      // Set imageUrl to first image for backward compatibility
      const submitData = {
        ...formData,
        imageUrl: formData.images[0]
      };

      if (isEdit) {
        await productService.updateProduct(product._id, submitData);
        toast.success("Product updated successfully");
      } else {
        await productService.createProduct(submitData);
        toast.success("Product created successfully");
      }
      onSave();
    } catch (error) {
      console.error("Failed to save product", error);
      toast.error(error.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {isEdit ? "Edit Product" : "Add New Product"}
          </h2>
          <p className="text-sm text-gray-500">
            {isEdit ? `Modifying ${product.name}` : "Create a new entry in your catalog"}
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-white rounded-lg transition text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
              <input
                type="text"
                name="name"
                required
                className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
                <input
                  type="number"
                  name="price"
                  required
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                  value={formData.price}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                <input
                  type="number"
                  name="discountPercentage"
                  min="0"
                  max="100"
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                  value={formData.discountPercentage}
                  onChange={handleChange}
                />
                {formData.discountPercentage > 0 && formData.price && (
                  <p className="text-xs text-green-600 mt-1 font-medium">
                    Sale price: ₹{Math.round(formData.price * (1 - formData.discountPercentage / 100))}
                  </p>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
              <input
                type="number"
                name="stock"
                required
                className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                value={formData.stock}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Categories *</label>
              <div className="grid grid-cols-2 gap-2 p-3 border rounded-xl bg-gray-50/30 max-h-40 overflow-y-auto">
                {categories.map((cat) => (
                  <label key={cat._id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1 rounded transition">
                    <input
                      type="checkbox"
                      checked={formData.categories.includes(cat._id)}
                      onChange={() => handleCategoryToggle(cat._id)}
                      className="w-4 h-4 rounded text-green-600 focus:ring-green-500 border-gray-300"
                    />
                    <span className="text-sm text-gray-700">{cat.name}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">Select one or more categories</p>
            </div>

            {formData.categories.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SubCategories</label>
                <div className="grid grid-cols-2 gap-2 p-3 border rounded-xl bg-gray-50/30 max-h-40 overflow-y-auto">
                  {subCategories
                    .filter(sub => formData.categories.includes(sub.category?._id || sub.category))
                    .map((sub) => (
                      <label key={sub._id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1 rounded transition">
                        <input
                          type="checkbox"
                          checked={formData.subCategories.includes(sub._id)}
                          onChange={() => handleSubCategoryToggle(sub._id)}
                          className="w-4 h-4 rounded text-green-600 focus:ring-green-500 border-gray-300"
                        />
                        <span className="text-sm text-gray-700">{sub.name}</span>
                      </label>
                    ))}
                </div>
                {subCategories.filter(sub => formData.categories.includes(sub.category?._id || sub.category)).length === 0 && (
                  <p className="text-xs text-gray-400 mt-1">No subcategories available for selected categories</p>
                )}
                <p className="text-xs text-gray-500 mt-1">Select one or more subcategories (optional)</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                rows="4"
                className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none resize-none"
                value={formData.description}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>

          {/* Media & Details */}
          <div className="space-y-4">
            {/* Product Images Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Images * (up to 5)
              </label>
              <ImageUpload
                maxFiles={5}
                uploadType="product"
                existingImages={formData.images.map(url => ({ url, publicId: '' }))}
                onUploadComplete={(imageObjects) => {
                  // Extract URLs from image objects
                  const urls = imageObjects.map(img => img.url);
                  setFormData(prev => ({ ...prev, images: urls }));
                }}
              />
              <p className="text-xs text-gray-500 mt-2">
                Upload high-quality images of your product. First image will be the main display image.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sunlight</label>
                <input
                  type="text"
                  name="sunlight"
                  placeholder="e.g. Full Sun"
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                  value={formData.sunlight}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Watering</label>
                <input
                  type="text"
                  name="watering"
                  placeholder="e.g. Twice a week"
                  className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                  value={formData.watering}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Care Instructions</label>
              <input
                type="text"
                name="careInstructions"
                className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                value={formData.careInstructions}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Benefits</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="flex-1 px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                  value={newBenefit}
                  onChange={(e) => setNewBenefit(e.target.value)}
                  placeholder="Add a benefit..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddBenefit())}
                />
                <button
                  type="button"
                  onClick={handleAddBenefit}
                  className="p-2 bg-emerald-100 text-emerald-700 rounded-xl hover:bg-emerald-200"
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.benefits.map((benefit, index) => (
                  <span key={index} className="flex items-center gap-1 bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs">
                    {benefit}
                    <button type="button" onClick={() => handleRemoveBenefit(index)}>
                      <X size={12} className="text-gray-400 hover:text-red-500" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3 border-t pt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl text-gray-500 hover:bg-gray-50 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-2 bg-green-900 text-white rounded-xl font-bold hover:bg-green-800 transition disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? "Saving..." : (
              <>
                <Save size={18} />
                <span>{isEdit ? "Update Product" : "Create Product"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProductForm;
