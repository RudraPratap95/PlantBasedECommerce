function CategoryFilter({
  selectedCategory,
  setSelectedCategory,
}) {
  const categories = ["All", "Plant", "Pot", "Tree"];

  return (
    <div className="bg-white shadow-sm py-4 px-6 flex justify-between">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => setSelectedCategory(category)}
          className={`flex flex-col items-center text-sm ${selectedCategory === category
              ? "text-green-600"
              : "text-gray-700"
            }`}
        >
          <span className="mt-1">{category}</span>
        </button>
      ))}
    </div>
  );
}

export default CategoryFilter;
