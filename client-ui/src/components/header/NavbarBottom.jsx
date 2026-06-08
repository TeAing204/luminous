import { Box, Typography, MenuItem } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { MdExpandMore } from "react-icons/md";
import axios from "axios";

const NavbarBottom = () => {
  const { pathname } = useLocation();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [openIndex, setOpenIndex] = useState(null);
  const closeTimeoutRef = useRef(null);

  const clearCloseTimeout = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    const fetchMenuData = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          axios.get("http://localhost:8080/api/public/categories/tree"),
          axios.get("http://localhost:8080/api/public/brands/all")
        ]);
        
        const catChildren = catRes.data.map(c => ({
          label: c.name,
          to: `/products?categoryId=${c.categoryId}`
        }));
        
        const brandChildren = brandRes.data.map(b => ({
          label: b.name,
          to: `/products?brandId=${b.brandId}`
        }));
        
        setCategories(catChildren);
        setBrands(brandChildren);
      } catch (err) {
        console.error("Failed to fetch menu data", err);
      }
    };
    fetchMenuData();
  }, []);

  const navItems = [
    { label: "Trang chủ", to: "/" },
    { label: "Giới thiệu", to: "/about" },
    { label: "Danh mục", children: categories.length > 0 ? categories : [{ label: "Đang tải...", to: "#" }] },
    { label: "Thương hiệu", children: brands.length > 0 ? brands : [{ label: "Đang tải...", to: "#" }] },
    { label: "Sản phẩm", to: "/products" },
    { label: "Liên hệ", to: "/contact" },
  ];

  const handleMouseEnter = (index) => {
    clearCloseTimeout();
    setOpenIndex(index);
  };

  const handleMouseLeave = (delay = 120) => {
    clearCloseTimeout();
    closeTimeoutRef.current = setTimeout(() => {
      setOpenIndex(null);
      closeTimeoutRef.current = null;
    }, delay);
  };

  return (
    <div className="bg-white w-full h-[74px] lg:flex items-center hidden">
      <Box display="flex" gap={1} alignItems="center">
        {navItems.map((item, idx) => {
          const hasChildren = Boolean(item.children);

          const isActive = !hasChildren && pathname === item.to;

          const isActiveParent =
            hasChildren &&
            item.children.some((child) => pathname.startsWith(child.to));

          const isOpen = openIndex === idx;

          return (
            <Box
              key={item.label}
              sx={{ position: "relative" }}
              onMouseEnter={hasChildren ? () => handleMouseEnter(idx) : undefined}
              onMouseLeave={hasChildren ? () => handleMouseLeave(120) : undefined}
            >
              <Typography
                component={hasChildren ? "div" : Link}
                to={hasChildren ? undefined : item.to}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontWeight: "500",
                  cursor: "pointer",
                  textDecoration: "none",
                  color: isActive || isActiveParent ? "var(--main-color)" : "#000",
                  fontSize: "16px",
                  px: 2,
                  py: 1,
                  position: "relative",

                  "&:hover": { color: "var(--main-color)" },

                  "&:after": {
                    content: '""',
                    position: "absolute",
                    bottom: -4,
                    left: 0,
                    width: isActive || isActiveParent ? "100%" : "0%",
                    height: "3px",
                    backgroundColor: "var(--main-color)",
                    transition: "0.3s ease",
                  },

                  "&:hover:after": {
                    width: "100%",
                  },
                }}
              >
                {item.label}
                {hasChildren && <MdExpandMore />}
              </Typography>

              {hasChildren && (
                <Box
                  onMouseEnter={clearCloseTimeout}
                  onMouseLeave={() => handleMouseLeave(120)}
                  sx={{
                    position: "absolute",
                    top: "140%",
                    left: 0,
                    minWidth: 160,
                    bgcolor: "background.paper",
                    boxShadow: 3,
                    borderRadius: 1,
                    zIndex: 50,
                    py: 0.5,

                    opacity: isOpen ? 1 : 0,
                    transform: isOpen ? "translateY(0)" : "translateY(8px)",
                    visibility: isOpen ? "visible" : "hidden",
                    transition: "opacity 0.2s ease, transform 0.2s ease, visibility 0.2s",
                  }}
                >
                  {item.children.map((child) => (
                    <MenuItem
                      key={child.label}
                      component={Link}
                      to={child.to}
                      onClick={() => setOpenIndex(null)}
                      sx={{
                        fontSize: "14px",
                        whiteSpace: "nowrap",
                        "&:hover": { color: "var(--main-color)" },
                      }}
                    >
                      {child.label}
                    </MenuItem>
                  ))}
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </div>
  );
};

export default NavbarBottom;
