import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// Load cart từ LocalStorage nếu là Guest
const loadLocalCart = () => {
  const localCart = localStorage.getItem("cart");
  return localCart ? JSON.parse(localCart) : { items: [], totalQuantity: 0, totalPrice: 0 };
};

const initialState = {
  data: loadLocalCart(),
  status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  appliedCoupon: null,
};

// ==================== ASYNC THUNKS (dùng cookie JWT qua api instance) ====================

export const fetchServerCart = createAsyncThunk("cart/fetchServerCart", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/cart");
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Failed to fetch cart");
  }
});

export const addToServerCart = createAsyncThunk("cart/addToServerCart", async (payload, { rejectWithValue }) => {
  try {
    const response = await api.post("/cart/add", payload);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Failed to add to cart");
  }
});

export const removeFromServerCart = createAsyncThunk("cart/removeFromServerCart", async (cartItemId, { rejectWithValue }) => {
  try {
    const response = await api.delete(`/cart/item/${cartItemId}`);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Failed to remove item");
  }
});

export const updateServerCartQuantity = createAsyncThunk("cart/updateServerCartQuantity", async ({ cartItemId, quantity }, { rejectWithValue }) => {
  try {
    const response = await api.put(`/cart/item/${cartItemId}`, null, {
      params: { quantity },
    });
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Failed to update quantity");
  }
});

// Sync giỏ local lên server (khi user đăng nhập)
export const syncLocalCartToServer = createAsyncThunk(
  "cart/syncLocalCartToServer",
  async (_, { getState, rejectWithValue }) => {
    try {
      const localItems = getState().cart.data.items;
      if (!localItems || localItems.length === 0) {
        // Không có local cart → chỉ fetch server cart
        const response = await api.get("/cart");
        return response.data;
      }

      // Thêm từng item local vào server cart
      let serverCart;
      for (const item of localItems) {
        const response = await api.post("/cart/add", {
          variantId: item.variantId,
          quantity: item.quantity,
        });
        serverCart = response.data;
      }

      // Xóa local cart sau khi sync thành công
      localStorage.removeItem("cart");

      return serverCart;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to sync cart");
    }
  }
);

// Xóa toàn bộ giỏ hàng trên server (sau khi đặt hàng thành công)
export const clearServerCart = createAsyncThunk("cart/clearServerCart", async (_, { rejectWithValue }) => {
  try {
    await api.delete("/cart/clear");
    return null;
  } catch (err) {
    return rejectWithValue(err.response?.data || "Failed to clear cart");
  }
});

// ==================== SLICE ====================

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // Action cập nhật giỏ LocalStorage (Guest)
    addToLocalCart: (state, action) => {
      const { variantId, quantity, price, productData } = action.payload;
      
      const existingItem = state.data.items.find(item => item.variantId === variantId);
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.data.items.push({
          variantId,
          quantity,
          price,
          ...productData
        });
      }
      
      state.data.totalQuantity = state.data.items.reduce((acc, curr) => acc + curr.quantity, 0);
      state.data.totalPrice = state.data.items.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
      
      localStorage.setItem("cart", JSON.stringify(state.data));
    },
    removeFromLocalCart: (state, action) => {
      const variantIdToRemove = action.payload;
      state.data.items = state.data.items.filter(item => item.variantId !== variantIdToRemove);
      state.data.totalQuantity = state.data.items.reduce((acc, curr) => acc + curr.quantity, 0);
      state.data.totalPrice = state.data.items.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
      localStorage.setItem("cart", JSON.stringify(state.data));
    },
    updateLocalCartQuantity: (state, action) => {
      const { variantId, quantity } = action.payload;
      const itemToUpdate = state.data.items.find(item => item.variantId === variantId);
      if (itemToUpdate && quantity > 0) {
        itemToUpdate.quantity = quantity;
        
        state.data.totalQuantity = state.data.items.reduce((acc, curr) => acc + curr.quantity, 0);
        state.data.totalPrice = state.data.items.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
        localStorage.setItem("cart", JSON.stringify(state.data));
      }
    },
    clearCart: (state) => {
      state.data = { items: [], totalQuantity: 0, totalPrice: 0 };
      state.appliedCoupon = null;
      localStorage.removeItem("cart");
    },
    applyCoupon: (state, action) => {
      state.appliedCoupon = action.payload;
    },
    removeCoupon: (state) => {
      state.appliedCoupon = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchServerCart.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = "succeeded";
      })
      // Add
      .addCase(addToServerCart.pending, (state) => {
        state.status = "loading";
      })
      .addCase(addToServerCart.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = "succeeded";
      })
      .addCase(addToServerCart.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // Remove
      .addCase(removeFromServerCart.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = "succeeded";
      })
      // Update quantity
      .addCase(updateServerCartQuantity.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = "succeeded";
      })
      // Sync local → server
      .addCase(syncLocalCartToServer.fulfilled, (state, action) => {
        state.data = action.payload;
        state.status = "succeeded";
      })
      // Clear server cart
      .addCase(clearServerCart.fulfilled, (state) => {
        state.data = { items: [], totalQuantity: 0, totalPrice: 0 };
        state.appliedCoupon = null;
        state.status = "succeeded";
      });
  }
});

export const { addToLocalCart, removeFromLocalCart, updateLocalCartQuantity, clearCart, applyCoupon, removeCoupon } = cartSlice.actions;
export default cartSlice.reducer;
