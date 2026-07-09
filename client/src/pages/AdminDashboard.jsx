import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import OrderManagement from "../components/admin/OrderManagement";
import ProductTable from "../components/admin/ProductTable";
import ProductForm from "../components/admin/ProductForm";
import CategoryTable from "../components/admin/CategoryTable";
import CategoryForm from "../components/admin/CategoryForm";
import SubCategoryTable from "../components/admin/SubCategoryTable";
import SubCategoryForm from "../components/admin/SubCategoryForm";
import SellerApplications from "../components/admin/SellerApplications";
import BulkOrdersAdmin from "../components/admin/BulkOrdersAdmin";
import AnalyticsDashboard from "./AnalyticsDashboard";
import { ShoppingBag, Package, Plus, ChevronLeft, BarChart2, List, Layers, Users, Truck } from "lucide-react";

function AdminDashboard() {
  const { tab, id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(tab || "analytics");
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Category State
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // SubCategory State
  const [showSubCategoryForm, setShowSubCategoryForm] = useState(false);
  const [editingSubCategory, setEditingSubCategory] = useState(null);

  // Sync state with URL params
  useEffect(() => {
    if (tab && ['analytics', 'orders', 'products', 'categories', 'subcategories', 'sellers', 'bulk-orders'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [tab]);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    navigate(`/admin/${newTab}`);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowProductForm(true);
  };

  const handleFormClose = () => {
    setShowProductForm(false);
    setEditingProduct(null);
  };

  // Category Handlers
  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setShowCategoryForm(true);
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    setShowCategoryForm(true);
  };

  const handleCategoryFormClose = () => {
    setShowCategoryForm(false);
    setEditingCategory(null);
  };

  // SubCategory Handlers
  const handleEditSubCategory = (subCategory) => {
    setEditingSubCategory(subCategory);
    setShowSubCategoryForm(true);
  };

  const handleAddSubCategory = () => {
    setEditingSubCategory(null);
    setShowSubCategoryForm(true);
  };

  const handleSubCategoryFormClose = () => {
    setShowSubCategoryForm(false);
    setEditingSubCategory(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 p-4 md:p-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 md:mb-8">
          <div className="mb-4">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white transition-colors">Admin Dashboard</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base">Manage your store operations and catalog</p>
          </div>

          {/* Tab bar — horizontally scrollable on mobile */}
          <div
            className="w-full"
            style={{
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch',
              /* Hide scrollbar on all browsers */
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            <style>{`.admin-tabs::-webkit-scrollbar { display: none; }`}</style>
            <div className="admin-tabs flex bg-white dark:bg-slate-800 p-1 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 w-max min-w-full md:w-auto transition-colors">
              <button
                onClick={() => handleTabChange("analytics")}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === "analytics" ? "bg-green-900 text-white shadow-md" : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700"
                  }`}
              >
                <BarChart2 size={18} />
                <span>Analytics</span>
              </button>
              <button
                onClick={() => handleTabChange("orders")}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === "orders" ? "bg-green-900 text-white shadow-md" : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700"
                  }`}
              >
                <ShoppingBag size={18} />
                <span>Orders</span>
              </button>
              <button
                onClick={() => handleTabChange("products")}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === "products" ? "bg-green-900 text-white shadow-md" : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700"
                  }`}
              >
                <Package size={18} />
                <span>Products</span>
              </button>
              <button
                onClick={() => handleTabChange("categories")}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === "categories" ? "bg-green-900 text-white shadow-md" : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700"
                  }`}
              >
                <List size={18} />
                <span>Categories</span>
              </button>
              <button
                onClick={() => handleTabChange("subcategories")}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === "subcategories" ? "bg-green-900 text-white shadow-md" : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700"
                  }`}
              >
                <Layers size={18} />
                <span>SubCategories</span>
              </button>
              <button
                onClick={() => handleTabChange("sellers")}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === "sellers" ? "bg-green-900 text-white shadow-md" : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700"
                  }`}
              >
                <Users size={18} />
                <span>Sellers</span>
              </button>
              <button
                onClick={() => handleTabChange("bulk-orders")}
                className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === "bulk-orders" ? "bg-green-900 text-white shadow-md" : "text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700"
                  }`}
              >
                <Truck size={18} />
                <span>Bulk Orders</span>
              </button>
            </div>
          </div>
        </header>

        <main className="space-y-6">
          {showProductForm ? (
            <div className="animate-fadeIn">
              <button
                onClick={handleFormClose}
                className="mb-4 flex items-center gap-1 text-green-700 font-bold hover:text-green-800 transition"
              >
                <ChevronLeft size={20} />
                Back to Catalog
              </button>
              <ProductForm
                product={editingProduct}
                onClose={handleFormClose}
                onSave={() => {
                  handleFormClose();
                  // Table will re-fetch on mount when we return
                }}
              />
            </div>
          ) : activeTab === "analytics" ? (
            <AnalyticsDashboard />
          ) : activeTab === "orders" ? (
            <div className="animate-fadeIn">
              <OrderManagement highlightOrderId={id} />
            </div>
          ) : activeTab === "categories" ? (
            <div className="animate-fadeIn">
              {showCategoryForm && (
                <CategoryForm
                  category={editingCategory}
                  onClose={handleCategoryFormClose}
                  onSave={handleCategoryFormClose}
                />
              )}
              <CategoryTable
                onEdit={handleEditCategory}
                onAdd={handleAddCategory}
              />
            </div>
          ) : activeTab === "subcategories" ? (
            <div className="animate-fadeIn">
              {showSubCategoryForm && (
                <SubCategoryForm
                  subCategory={editingSubCategory}
                  onClose={handleSubCategoryFormClose}
                  onSave={handleSubCategoryFormClose}
                />
              )}
              <SubCategoryTable
                onEdit={handleEditSubCategory}
                onAdd={handleAddSubCategory}
              />
            </div>
          ) : activeTab === "sellers" ? (
            <div className="animate-fadeIn">
              <SellerApplications />
            </div>
          ) : activeTab === "bulk-orders" ? (
            <div className="animate-fadeIn">
              <BulkOrdersAdmin />
            </div>
          ) : (
            <div className="animate-fadeIn">
              <ProductTable
                onEdit={handleEditProduct}
                onAdd={handleAddProduct}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
