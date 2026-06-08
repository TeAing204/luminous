import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { useState } from "react";
import { MdList, MdViewModule } from "react-icons/md";

const ListView = ({ viewType, onViewChange }) => {
  const handleChange = (event, nextView) => {
    if (nextView !== null) {
      onViewChange(nextView);
    }
  };
  return (
    <ToggleButtonGroup
      orientation="horizontal"
      value={viewType}
      exclusive
      onChange={handleChange}
    >
      <ToggleButton size="small" value="module" aria-label="module">
        <MdViewModule className="text-2xl"/>
      </ToggleButton>
      <ToggleButton size="small" value="list" aria-label="list">
        <MdList className="text-2xl"/>
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

export default ListView;
