import { Slider, TextField, Button } from "@mui/material";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

function valuetext(value) {
  return `${value} VNĐ`;
}

const formatVND = (num) => {
  if (!num) return "";
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};


const PriceFilter = ({ minPrice, maxPrice }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [value, setValue] = useState([Number(minPrice) || 0, Number(maxPrice) || 2000000]); 

  useEffect(() => {
    setValue([Number(minPrice) || 0, Number(maxPrice) || 2000000]);
  }, [minPrice, maxPrice]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const handleMinInput = (e) => {
    const newMin = Number(e.target.value);
    if (newMin <= value[1]) {
      setValue([newMin, value[1]]);
    }
  };

  const handleMaxInput = (e) => {
    const newMax = Number(e.target.value);
    if (newMax >= value[0]) {
      setValue([value[0], newMax]);
    }
  };

  const handleApply = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("minPrice", value[0]);
    newParams.set("maxPrice", value[1]);
    newParams.set("pageNumber", 0);
    setSearchParams(newParams);
  };

  return (
    <div className="w-full bg-(--cream-color) p-6 rounded-xl border border-gray-200">
      <div className="text-xl font-semibold px-2 text-(--title-color) border-l-4 border-(--main-color)">
        Giá sản phẩm
      </div>
      <div className="flex justify-between mt-4 font-semibold text-(--title-color)">
        <span>{formatVND(value[0])} VNĐ</span>
        <span>-</span>
        <span>{formatVND(value[1])} VNĐ</span>
      </div>

      <Slider
        sx={{ color: "var(--main-color)", mt: 2 }}
        value={value}
        onChange={handleChange}
        valueLabelDisplay="auto"
        getAriaValueText={valuetext}
        min={0}
        max={5000000}
        step={50000}
      />

      {/* Inputs */}
      <div className="grid grid-cols-1 gap-4 mt-4">
        <div className="flex items-center gap-2">  
          <TextField
            value={value[0]}
            onChange={handleMinInput}
            size="small"
            fullWidth
            type="number"
          />
          <span className="px-2 h-full flex items-center bg-(--main-color)/10 text-(--title-color) text-sm rounded"> VNĐ </span>
        </div>

        <div className="flex items-center gap-2">
          <TextField
            value={value[1]}
            onChange={handleMaxInput}
            size="small"
            fullWidth
            type="number"
          />
          <span className="px-2 h-full flex items-center bg-(--main-color)/10 text-(--title-color) text-sm rounded"> VNĐ </span>
        </div>
      </div>

      <Button
        onClick={handleApply}
        variant="contained"
        fullWidth
        sx={{
          mt: 3,
          textTransform: "none",
          backgroundColor: "var(--main-color)",
          borderRadius: "10px",
        }}
      >
        Áp dụng
      </Button>
    </div>
  );
};

export default PriceFilter;
