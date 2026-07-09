import { useState, useEffect } from "react";
import categoryService from "../../services/categoryService";
import { X, Save } from "lucide-react";
import toast from "react-hot-toast";

function CategoryForm({ category, onClose, onSave }) {
  const [loading, setLoading] = useState(false);
  const isEdit = !!category;

  const [formData, setFormData] = useState({
    name: "",
    description: ""
  });

  useEffect(() => {
    if (isEdit) {
      setFormData({
        name: category.name,
        description: category.description || ""
      });
    }
  }, [category, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      setLoading(true);
      if (isEdit) {
        await categoryService.updateCategory(category._id, formData);
        toast.success("Category updated successfully");
      } else {
        await categoryService.createCategory(formData);
        toast.success("Category created successfully");
      }
      onSave();
    } catch (error) {
      console.error("Failed to save category", error);
      toast.error(error.message || "Failed to save category");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scaleIn">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {isEdit ? "Edit Category" : "Add Category"}
            </h2>
            <p className="text-sm text-gray-500">
              {isEdit ? "Modify category details" : "Create a new category"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-lg transition text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category Name *</label>
            <input
              type="text"
              name="name"
              required
              className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Indoor Plants"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              rows="3"
              className="w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-green-500 outline-none resize-none"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of this category..."
            ></textarea>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-gray-500 hover:bg-gray-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-green-900 text-white rounded-xl font-bold hover:bg-green-800 transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? "Saving..." : (
                <>
                  <Save size={18} />
                  <span>{isEdit ? "Update" : "Create"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CategoryForm;
