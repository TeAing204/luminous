import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { styled } from "@mui/material/styles";

const sizes = ["S", "M", "L"];
const SizeButton = styled(ToggleButton)(() => ({
  width: "48px",
  height: "48px",
  border: "1px solid #ccc !important",   
  borderRadius: "8px !important",        
  color: "#000",
  fontWeight: 500,
  textTransform: "none",

  "&.Mui-selected": {
    backgroundColor: "var(--main-color)",
    color: "#fff",
    borderColor: "var(--main-color) !important",
  },

  "&:hover": {
    borderColor: "var(--main-color)",
  },
}));

export default function SizeSelector({ value, onChange }) {
  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      onChange={(e, val) => val && onChange(val)}
      sx={{
        gap: 2
      }}
    >
      {sizes.map((s) => (
        <SizeButton key={s} value={s}>
          {s}
        </SizeButton>
      ))}
    </ToggleButtonGroup>
  );
}
