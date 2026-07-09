import request from "./api";

const categoryService = {
  getAllCategories: async () => {
    const res = await request("/categories");
    return res.data || res;
  },

  createCategory: async (categoryData) => {
    const res = await request("/categories", {
      method: "POST",
      body: JSON.stringify(categoryData),
    });
    return res.data || res;
  },

  updateCategory: async (id, categoryData) => {
    const res = await request(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(categoryData),
    });
    return res.data || res;
  },

  deleteCategory: async (id) => {
    const res = await request(`/categories/${id}`, {
      method: "DELETE",
    });
    return res.data || res;
  },

  // SubCategory endpoints
  getAllSubCategories: async () => {
    const res = await request("/categories/subcategory/all");
    return res.data || res;
  },

  getSubCategoriesByCategory: async (categoryId) => {
    const res = await request(`/categories/${categoryId}/subcategories`);
    return res.data || res;
  },

  createSubCategory: async (categoryId, subCategoryData) => {
    const res = await request(`/categories/${categoryId}/subcategories`, {
      method: "POST",
      body: JSON.stringify(subCategoryData),
    });
    return res.data || res;
  },

  deleteSubCategory: async (id) => {
    const res = await request(`/categories/subcategory/${id}`, {
      method: "DELETE",
    });
    return res.data || res;
  },
};

export default categoryService;
