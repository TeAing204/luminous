import { RadioGroup, Radio, FormControlLabel } from "@mui/material";
import { styled } from "@mui/material/styles";

const colors = [
  { label: "Black", value: "#222" },
  { label: "Gray", value: "#bfbfbf" },
  { label: "Blue", value: "#1f3c88" },
  { label: "Pink", value: "#c27687" },
];

const ColorRadio = styled(Radio)(({  color }) => ({
  padding: 4,
  color: color,
  '&.Mui-checked': {
    border: `2px solid var(--main-color)`,
  },
  '& .MuiSvgIcon-root': {
    display: "none",
  },
  width: 28,
  height: 28,
  borderRadius: "50%",
  backgroundColor: color,
}));

export default function ColorPicker({ value, onChange }) {
  return (
    <RadioGroup row value={value} onChange={(e) => onChange(e.target.value)}>
      {colors.map((c) => (
        <FormControlLabel sx={{mx: 0, mr: 1}}
          key={c.label}
          value={c.label}
          control={<ColorRadio color={c.value} />}
          label=""
        />
      ))}
    </RadioGroup>
  );
}
