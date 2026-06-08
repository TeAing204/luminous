import { Button, Checkbox, FormControlLabel, InputAdornment, OutlinedInput } from "@mui/material";
import { useEffect, useState } from "react";
import { CiSearch } from "react-icons/ci";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

const BrandFilter = () => {
  const [brands, setBrands] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const currentBrandId = searchParams.get("brandId");

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/public/brands/all");
        setBrands(response.data);
      } catch (error) {
        console.error("Failed to fetch brands", error);
      }
    };
    fetchBrands();
  }, []);

  const handleBrandChange = (id) => {
    const newParams = new URLSearchParams(searchParams);
    if (currentBrandId === id.toString()) {
      newParams.delete("brandId");
    } else {
      newParams.set("brandId", id);
    }
    newParams.set("pageNumber", 0);
    setSearchParams(newParams);
  };

  const filteredBrands = brands.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full bg-(--cream-color) p-4 rounded-lg border border-gray-200">
      <div className="text-xl font-semibold px-2 text-(--title-color) border-l-4 border-(--main-color)">
        Thương hiệu
      </div>
      <div className="w-full pt-6">
        <OutlinedInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            id="outlined-adornment"
            endAdornment={<InputAdornment position="end"><CiSearch className="text-xl"/></InputAdornment>}
            size="small"
            sx={{width: '100%'}}
            placeholder="Tìm kiếm thương hiệu ..."
          />
      </div>
      <div className="my-2 py-2 border-b border-gray-300 max-h-60 overflow-y-auto">
        {filteredBrands.length > 0 ? (
          filteredBrands.map((brand) => (
            <div key={brand.brandId} className="flex justify-between items-center">
                <div>
                    <FormControlLabel 
                      control={
                        <Checkbox 
                          size="small" 
                          color="secondary" 
                          checked={currentBrandId === brand.brandId.toString()}
                          onChange={() => handleBrandChange(brand.brandId)}
                        />
                      } 
                      label={brand.name} 
                    />
                </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500 py-2">Không tìm thấy thương hiệu nào.</p>
        )}
      </div>
      <div className="flex items-center justify-between my-4">
        <Button 
          onClick={() => {
            const newParams = new URLSearchParams(searchParams);
            newParams.delete("brandId");
            setSearchParams(newParams);
          }}
          sx={{textTransform: 'none', color: 'var(--main-color)', borderColor: 'var(--main-color)'}} 
          variant="outlined" 
          fullWidth
        >
          Xóa lọc
        </Button>
      </div>
    </div>
  );
};

export default BrandFilter;
