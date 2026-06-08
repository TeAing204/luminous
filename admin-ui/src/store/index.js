import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import categoryReducer from './slices/categorySlice';
import brandReducer from './slices/brandSlice';
import productReducer from './slices/productSlice';
import uiReducer from './slices/uiSlice';
import roleReducer from './slices/roleSlice';
import staffReducer from './slices/staffSlice';
import profileReducer from './slices/profileSlice';
import couponReducer from './slices/couponSlice';
import customerReducer from './slices/customerSlice';
import orderReducer from './slices/orderSlice';
import bannerReducer from './slices/bannerSlice';
import supplierReducer from './slices/supplierSlice';
import reviewReducer from './slices/reviewSlice';
import adminChatReducer from './slices/adminChatSlice';
import dashboardReducer from './slices/dashboardSlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    categories: categoryReducer,
    brands: brandReducer,
    products: productReducer,
    ui: uiReducer,
    roles: roleReducer,
    staff: staffReducer,
    profile: profileReducer,
    coupons: couponReducer,
    customers: customerReducer,
    orders: orderReducer,
    banners: bannerReducer,
    suppliers: supplierReducer,
    reviews: reviewReducer,
    adminChat: adminChatReducer,
    dashboard: dashboardReducer,
    notifications: notificationReducer,
  },
});
