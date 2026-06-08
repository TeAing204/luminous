import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Fetch settings from the backend API
export const fetchSettings = createAsyncThunk(
  "appSettings/fetchSettings",
  async (_, { rejectWithValue }) => {
    try {
      // Direct call since the client-ui might not have a configured global axios instance
      const response = await axios.get("http://localhost:8080/api/settings");
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch settings");
    }
  }
);

const appSettingsSlice = createSlice({
  name: "appSettings",
  initialState: {
    settings: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.settings = action.payload;
        
        // Dynamically override root CSS variables if settings are fetched successfully
        if (action.payload?.primaryColor) {
           document.documentElement.style.setProperty('--main-color', action.payload.primaryColor);
        }
        
        // Update document title
        if (action.payload?.storeName) {
           document.title = action.payload.storeName;
        }
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default appSettingsSlice.reducer;
