import { IconButton } from "@mui/material";
import { useState, useEffect } from "react";
import { IoMdAdd, IoMdRemove } from "react-icons/io";

const NumberSpinner = ({ min = 1, max = 99, value, onChange }) => {
  const [val, setVal] = useState(value || min);

  // Đồng bộ khi prop value thay đổi từ parent
  useEffect(() => {
    if (value !== undefined && value !== val) {
      setVal(value);
    }
  }, [value]);

  // Khi max giảm (vd: đổi variant có ít tồn kho hơn), tự clamp về max
  useEffect(() => {
    if (val > max) {
      const clamped = Math.max(min, max);
      setVal(clamped);
      onChange && onChange(clamped);
    }
  }, [max]);

  const handleSet = (newValue) => {
    if (newValue === "" || isNaN(newValue)) {
      setVal("");
      return;
    }
    const num = Number(newValue);
    if (num < min || num > max) return;

    setVal(num);
    onChange && onChange(num);
  };

  return (
    <div className="flex items-center border w-fit rounded-lg">
      <IconButton onClick={() => handleSet(val - 1)} disabled={val <= min}>
        <IoMdRemove />
      </IconButton>

      <input
        type="number"
        className="py-2 w-20 text-center border-x outline-none appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        value={val}
        min={min}
        max={max}
        onChange={(e) => handleSet(e.target.value)}
      />

      <IconButton onClick={() => handleSet(val + 1)} disabled={val >= max}>
        <IoMdAdd />
      </IconButton>
    </div>
  );
};

export default NumberSpinner;
