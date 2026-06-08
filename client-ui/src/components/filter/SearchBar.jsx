import { useState } from "react";
import { IoSearch } from "react-icons/io5";
import { useSearchParams } from "react-router-dom";

const SearchBar = ({ height = "40px", initialValue = "" }) => {
  const [keyword, setKeyword] = useState(initialValue);
  const [searchParams, setSearchParams] = useSearchParams();

  const handleSearch = () => {
    const newParams = new URLSearchParams(searchParams);
    if (keyword) {
      newParams.set("keyword", keyword);
    } else {
      newParams.delete("keyword");
    }
    newParams.set("pageNumber", 0);
    setSearchParams(newParams);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="flex justify-between items-center" style={{ height }}>
      <span className="h-full w-full border border-gray-300 rounded-l-lg">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Tìm kiếm sản phẩm ... "
          className="px-4 h-full w-full rounded-l-lg focus:outline-none focus:ring-1 focus:ring-(--main-color) transition-all duration-300"
        />
      </span>

      <span 
        onClick={handleSearch}
        className="bg-(--main-color) h-full px-4 flex items-center justify-center rounded-r-lg cursor-pointer hover:bg-(--main-color)/90"
      >
        <IoSearch className="text-white" size="24px" />
      </span>
    </div>
  );
};

export default SearchBar;
