import { useState, useEffect } from "react";
import categoryService from "../../services/categoryService";
import { Edit2, Trash2, Search, Plus } from "lucide-react";
import toast from "react-hot-toast";

function SubCategoryTable({ onEdit, onAdd }) {
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchSubCategories();
  }, []);

  const fetchSubCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryService.getAllSubCategories();
      setSubCategories(data);
    } catch (error) {
      console.error("Failed to fetch subcategories", error);
      toast.error("Failed to load subcategories");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subcategory?")) return;
    try {
      await categoryService.deleteSubCategory(id);
      toast.success("Subcategory deleted successfully");
      setSubCategories((prev) => prev.filter((c) => c._id !== id));
    } catch (error) {
      console.error("Failed to delete subcategory", error);
      toast.error("Failed to delete subcategory");
    }
  };

  const filteredSubCategories = subCategories.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.category && c.category.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return <div className="p-8 text-center text-gray-500">Loading subcategories...</div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">SubCategories</h2>
          <p className="text-sm text-gray-500">{subCategories.length} subcategories found</p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search subcategories..."
              className="pl-9 pr-4 py-2 border rounded-lg text-sm w-full focus:ring-2 focus:ring-green-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-800 transition"
          >
            <Plus size={16} />
            <span>Add SubCategory</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600 font-medium border-b">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Parent Category</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredSubCategories.length === 0 ? (
              <tr>
                <td colSpan="3" className="p-8 text-center text-gray-400">No subcategories found.</td>
              </tr>
            ) : (
              filteredSubCategories.map((subCategory) => (
                <tr key={subCategory._id} className="hover:bg-gray-50/50 transition">
                  <td className="p-4 font-medium text-gray-800">{subCategory.name}</td>
                  <td className="p-4 text-gray-500">{subCategory.category ? subCategory.category.name : "-"}</td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleDelete(subCategory._id)}
                        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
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

export default SubCategoryTable;
