import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isSidebarOpen: false, // For mobile drawer
  isSidebarCollapsed: false, // For desktop responsive
  darkMode: true, // Luminous default is dark
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
    closeSidebar: (state) => {
      state.isSidebarOpen = false;
    },
    toggleSidebarCollapse: (state) => {
      state.isSidebarCollapsed = !state.isSidebarCollapsed;
    },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
  },
});

export const { toggleSidebar, closeSidebar, toggleSidebarCollapse, toggleDarkMode } = uiSlice.actions;
export default uiSlice.reducer;
