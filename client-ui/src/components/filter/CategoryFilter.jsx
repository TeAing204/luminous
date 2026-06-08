import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const CategoryFilter = () => {
  const [categories, setCategories] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategoryId = searchParams.get("categoryId");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/public/categories/tree");
        setCategories(response.data);
      } catch (error) {
        console.error("Failed to fetch categories", error);
      }
    };
    fetchCategories();
  }, []);

  const handleCategoryClick = (id) => {
    const newParams = new URLSearchParams(searchParams);
    if (currentCategoryId === id.toString()) {
      newParams.delete("categoryId");
    } else {
      newParams.set("categoryId", id);
    }
    newParams.set("pageNumber", 0);
    setSearchParams(newParams);
  };

  const renderCategory = (cat, isChild = false) => {
    const isActive = currentCategoryId === cat.categoryId.toString();
    return (
      <div key={cat.categoryId} className="group">
        <div 
          onClick={() => handleCategoryClick(cat.categoryId)}
          className={`cursor-pointer py-2 px-3 rounded-lg transition-all duration-300 flex items-center justify-between
            ${isChild ? "ml-4 text-sm" : "font-medium text-gray-700"}
            ${isActive ? "bg-(--main-color) text-white shadow-md scale-[1.02]" : "hover:bg-(--main-color)/10 hover:text-(--main-color)"}
          `}
        >
          <span>{cat.name}</span>
          {isActive && <span className="w-1.5 h-1.5 bg-white rounded-full"></span>}
        </div>
        
        {cat.children && cat.children.length > 0 && (
          <div className="mt-1 space-y-1">
            {cat.children.map(child => renderCategory(child, true))}
          </div>
        )}
        {!isChild && <div className="h-[1px] bg-gray-100 my-2 last:hidden"></div>}
      </div>
    );
  };

  return (
    <div className="w-full bg-(--cream-color) p-5 rounded-xl border border-gray-200">
      <div className="text-xl font-bold px-2 text-(--title-color) border-l-4 border-(--main-color) mb-6">
        Danh mục
      </div>
      <div className="space-y-1">
        {categories.length > 0 ? (
          categories.map((cat) => renderCategory(cat))
        ) : (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-8 bg-gray-200 animate-pulse rounded-sm"></div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryFilter;
