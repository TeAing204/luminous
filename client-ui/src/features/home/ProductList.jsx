import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import ProductCard from "../products/ProductCard";
import { Button, CircularProgress } from "@mui/material";
import { FaArrowRight } from "react-icons/fa";
import { fetchPublicProducts } from "../products/productSlice";

const categories = ["Recent", "Popular", "Trending"];

const ProductList = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.products);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    // Determine sort based on tab index
    let sortBy = "createdAt";
    let sortDir = "desc";
    if (selectedIndex === 1) {
      sortBy = "salePrice"; // example
    } else if (selectedIndex === 2) {
      sortBy = "minPrice"; // example
    }
    dispatch(fetchPublicProducts({ pageSize: 8, sortBy, sortDir }));
  }, [dispatch, selectedIndex]);

  return (
    <div className="flex flex-col items-center">
      <div className="w-full">
        <TabGroup selectedIndex={selectedIndex} onChange={setSelectedIndex}>
          <TabList className="flex justify-center gap-4">
            {categories.map((name) => (
              <Tab
                key={name}
                className="rounded-full px-4 py-2 text-sm font-semibold text-black outline-none cursor-pointer
                data-hover:bg-(--main-color)/10 bg-(--main-color)/5 
                data-selected:outline-none data-selected:bg-(--main-color) data-selected:text-white transition-all"
              >
                {name}
              </Tab>
            ))}
          </TabList>

          <TabPanels className="mt-8">
            {categories.map((name) => (
              <TabPanel key={name} className="p-3 outline-none">
                {loading ? (
                  <div className="flex justify-center py-10">
                    <CircularProgress sx={{ color: 'var(--main-color)' }} />
                  </div>
                ) : error ? (
                  <div className="text-center text-red-500 py-10">
                    Failed to load products: {typeof error === "string" ? error : "Unknown error"}
                  </div>
                ) : items.length === 0 ? (
                  <div className="text-center text-gray-500 py-10">
                    No products found.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {items.map((product) => (
                      <ProductCard key={product.productId} product={product} />
                    ))}
                  </div>
                )}
              </TabPanel>
            ))}
          </TabPanels>
        </TabGroup>
      </div>
      <Button 
        size="large" 
        variant="contained" 
        sx={{backgroundColor: 'var(--main-color)', borderRadius: '40px', my: 10, textTransform: 'none', px: 4, py: 1.5, fontSize: '1rem', fontWeight: 'bold'}}
      >
        Xem thêm sản phẩm <FaArrowRight className="ml-2"/>
      </Button>
    </div>
  );
};

export default ProductList;
