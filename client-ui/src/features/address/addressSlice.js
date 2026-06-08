import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import addressApi from "../../api/addressApi";

export const fetchMyAddresses = createAsyncThunk(
  "address/fetchMyAddresses",
  async (_, { rejectWithValue }) => {
    try {
      const response = await addressApi.getMyAddresses();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Lỗi khi tải địa chỉ");
    }
  }
);

export const createAddress = createAsyncThunk(
  "address/createAddress",
  async (data, { rejectWithValue }) => {
    try {
      const response = await addressApi.createAddress(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Lỗi khi thêm địa chỉ");
    }
  }
);

export const updateAddress = createAsyncThunk(
  "address/updateAddress",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await addressApi.updateAddress(id, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Lỗi khi cập nhật địa chỉ");
    }
  }
);

export const deleteAddress = createAsyncThunk(
  "address/deleteAddress",
  async (id, { rejectWithValue }) => {
    try {
      await addressApi.deleteAddress(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Lỗi khi xóa địa chỉ");
    }
  }
);

export const setDefaultAddress = createAsyncThunk(
  "address/setDefaultAddress",
  async (id, { rejectWithValue }) => {
    try {
      await addressApi.setDefaultAddress(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Lỗi khi đặt mặc định");
    }
  }
);

const addressSlice = createSlice({
  name: "address",
  initialState: {
    addresses: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearAddressError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchMyAddresses.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyAddresses.fulfilled, (state, action) => {
        state.loading = false;
        state.addresses = action.payload;
      })
      .addCase(fetchMyAddresses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // create
      .addCase(createAddress.fulfilled, (state, action) => {
        state.addresses.push(action.payload);
        if (action.payload.isDefault) {
           state.addresses = state.addresses.map(a => a.addressId === action.payload.addressId ? a : {...a, isDefault: false});
        }
      })
      // update
      .addCase(updateAddress.fulfilled, (state, action) => {
        const index = state.addresses.findIndex((a) => a.addressId === action.payload.addressId);
        if (index !== -1) {
          state.addresses[index] = action.payload;
        }
        if (action.payload.isDefault) {
           state.addresses = state.addresses.map(a => a.addressId === action.payload.addressId ? a : {...a, isDefault: false});
        }
      })
      // delete
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.addresses = state.addresses.filter((a) => a.addressId !== action.payload);
      })
      // set default
      .addCase(setDefaultAddress.fulfilled, (state, action) => {
        state.addresses = state.addresses.map((a) => ({
          ...a,
          isDefault: a.addressId === action.payload,
        }));
      });
  },
});

export const { clearAddressError } = addressSlice.actions;
export default addressSlice.reducer;
