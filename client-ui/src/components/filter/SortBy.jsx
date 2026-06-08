import { Box, FormControl, MenuItem, Select } from "@mui/material";
import { useSearchParams } from "react-router-dom";

const SortBy = ({ currentSort }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const handleChange = (event) => {
    const value = event.target.value;
    const newParams = new URLSearchParams(searchParams);
    
    if (value.includes(",")) {
      const [sortBy, sortDir] = value.split(",");
      newParams.set("sortBy", sortBy);
      newParams.set("sortDir", sortDir);
    } else {
      // Fallback for old values
      if (value === "all" || value === "newest") {
        newParams.set("sortBy", "createdAt");
        newParams.set("sortDir", "desc");
      } else if (value === "lowToHigh") {
        newParams.set("sortBy", "price");
        newParams.set("sortDir", "asc");
      } else if (value === "highToLow") {
        newParams.set("sortBy", "price");
        newParams.set("sortDir", "desc");
      }
    }
    
    newParams.set("pageNumber", 0);
    setSearchParams(newParams);
  };

  return (
    <Box sx={{ minWidth: 120 }}>
      <FormControl fullWidth>
        <Select
          size="small"
          id="sortBy"
          value={currentSort || "createdAt,desc"}
          onChange={handleChange}
          sx={{
            borderRadius: "8px",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "gray", 
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--main-color)", 
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--main-color) !important", 
            },
            "&.Mui-focused": {
              color: "var(--main-color)",
            },
          }}
        >
          <MenuItem value="createdAt,desc">Mới nhất</MenuItem>
          <MenuItem value="price,asc">Giá: Thấp - Cao</MenuItem>
          <MenuItem value="price,desc">Giá: Cao - Thấp</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
};

export default SortBy;
