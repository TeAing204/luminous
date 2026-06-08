import { Box, Button } from "@mui/material";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import axios from "axios";
import ProductCard from "../products/ProductCard";
import { CircularProgress } from "@mui/material";

const CategoryCard = () => {
  const navigate = useNavigate();
  const { settings } = useSelector(state => state.appSettings);
  const [value, setValue] = useState("0");
  const [categories, setCategories] = useState([]);
  const [categoryProducts, setCategoryProducts] = useState({});
  const [loadingProducts, setLoadingProducts] = useState({});

  // Load featured category details
  useEffect(() => {
    if (!settings?.featuredCategoryIds) return;
    const ids = settings.featuredCategoryIds.split(',').filter(Boolean);
    if (ids.length === 0) return;

      axios.get("http://localhost:8080/api/public/categories")
      .then(res => {
        const data = res.data;
        const allCats = Array.isArray(data) ? data : (data?.content || []);
        const featured = ids
          .map(id => allCats.find(c => c.categoryId === Number(id)))
          .filter(Boolean);
        setCategories(featured);
      })
      .catch(() => setCategories([]));
  }, [settings?.featuredCategoryIds]);

  // Fetch best-selling products for active category tab
  useEffect(() => {
    if (categories.length === 0) return;
    const cat = categories[Number(value)];
    if (!cat || categoryProducts[cat.categoryId]) return;

    setLoadingProducts(prev => ({ ...prev, [cat.categoryId]: true }));
    axios.get(`http://localhost:8080/api/public/products/best-sellers/category/${cat.categoryId}?limit=3`)
      .then(res => {
        setCategoryProducts(prev => ({ ...prev, [cat.categoryId]: res.data || [] }));
      })
      .catch(() => {
        setCategoryProducts(prev => ({ ...prev, [cat.categoryId]: [] }));
      })
      .finally(() => {
        setLoadingProducts(prev => ({ ...prev, [cat.categoryId]: false }));
      });
  }, [value, categories]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  // Don't render if no featured categories
  if (!settings?.featuredCategoryIds || categories.length === 0) return null;

  return (
    <div>
      <Box sx={{ width: "100%", typography: "body1", py: 6 }}>
        <TabContext value={value}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }} data-aos="fade-up" data-aos-offset='400'>
            <TabList
              onChange={handleChange}
              aria-label="Featured categories"
              variant="fullWidth"
              TabIndicatorProps={{ style: { backgroundColor: 'var(--main-color)' } }}
              sx={{
                '& .MuiTab-root': { fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 },
                '& .Mui-selected': { color: 'var(--main-color) !important' }
              }}
            >
              {categories.map((cat, idx) => (
                <Tab key={cat.categoryId} label={cat.name} value={String(idx)} />
              ))}
            </TabList>
          </Box>

          {categories.map((cat, idx) => {
            const products = categoryProducts[cat.categoryId] || [];
            const isLoading = loadingProducts[cat.categoryId];

            return (
              <TabPanel key={cat.categoryId} value={String(idx)} sx={{ px: 0 }}>
                {isLoading ? (
                  <div className="flex justify-center py-16">
                    <CircularProgress sx={{ color: 'var(--main-color)' }} />
                  </div>
                ) : products.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {products.map((product, pIdx) => (
                      <div
                        key={product.productId}
                        data-aos="fade-up"
                        data-aos-offset='400'
                        data-aos-delay={String(pIdx * 150 + 50)}
                      >
                        <ProductCard product={product} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-400">
                    Chưa có sản phẩm trong danh mục này
                  </div>
                )}

                <div className="flex justify-center mt-8">
                  <Button
                    variant="outlined"
                    sx={{
                      borderRadius: '30px',
                      borderColor: 'var(--main-color)',
                      color: 'var(--main-color)',
                      px: 4,
                      '&:hover': { backgroundColor: 'var(--main-color)', color: 'white', borderColor: 'var(--main-color)' }
                    }}
                    onClick={() => navigate(`/products?categoryId=${cat.categoryId}`)}
                  >
                    Xem tất cả {cat.name}
                  </Button>
                </div>
              </TabPanel>
            );
          })}
        </TabContext>
      </Box>
    </div>
  );
};

export default CategoryCard;
