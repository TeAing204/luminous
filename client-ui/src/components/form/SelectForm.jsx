import { Box, FormControl, MenuItem, Select } from "@mui/material";
import { Controller } from "react-hook-form";
import { useEffect, useState } from "react";
import axios from "axios";


const SelectForm = ({
  name,
  title,
  control,
  options = [],
  fetchUrl,
  valueKey = "id",
  labelKey = "name",
}) => {
  const [fetchedOptions, setFetchedOptions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!fetchUrl) return;
      try {
        const res = await axios.get(fetchUrl);
        setFetchedOptions(res.data || []);
      } catch (err) {
        console.error("Fetch select options error:", err);
      }
    };
    fetchData();
  }, [fetchUrl]);

  // Quyết định dùng options tĩnh hay động
  const finalOptions = fetchUrl ? fetchedOptions : options;

  return (
    <Box>
      <div className="py-2 mt-2">
        <p className="text-sm font-semibold text-(--title-color)">{title}</p>
      </div>

      <FormControl fullWidth>
        <Controller
          name={name}
          control={control}
          defaultValue=""
          rules={{ required: `Vui lòng chọn ${title}` }}
          render={({ field, fieldState }) => (
            <>
              <Select
                {...field}
                size="small"
                displayEmpty
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value)}
                sx={{
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#ccc",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#ccc",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    border: "1px solid var(--main-color)", 
                    boxShadow: "0 0 0 2px color-mix(in srgb, var(--main-color) 20%, transparent)",
                  },
                }}
              >
                <MenuItem value="">
                  <em>Chọn</em>
                </MenuItem>
                {finalOptions?.map((option) => (
                  <MenuItem key={option[valueKey]} value={option[valueKey]}>
                    {option[labelKey]}
                  </MenuItem>
                ))}
              </Select>

              {fieldState.error && (
                <p className="text-red-500 text-sm mt-1">
                  {fieldState.error.message}
                </p>
              )}
            </>
          )}
        />
      </FormControl>
    </Box>
  );
};

export default SelectForm;
