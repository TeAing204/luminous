import { configureStore } from "@reduxjs/toolkit";
import appSettingsReducer from "../src/features/appSettings/appSettingsSlice";
import productReducer from "../src/features/products/productSlice";
import cartReducer from "../src/features/cart/cartSlice";
import authReducer from "../src/features/auth/authSlice";
import orderReducer from "../src/features/order/orderSlice";
import wishlistReducer from "../src/features/wishlist/wishlistSlice";
import notificationReducer from "../src/features/notification/notificationSlice";
import bannerReducer from "../src/features/banner/bannerSlice";
import profileReducer from "../src/features/profile/profileSlice";
import addressReducer from "../src/features/address/addressSlice";
import chatReducer from "../src/features/chat/chatSlice";
import imageSearchReducer from "../src/features/imageSearch/imageSearchSlice";
import relatedProductsReducer from "../src/features/products/relatedProductsSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    appSettings: appSettingsReducer,
    products: productReducer,
    cart: cartReducer,
    order: orderReducer,
    wishlist: wishlistReducer,
    notification: notificationReducer,
    banner: bannerReducer,
    profile: profileReducer,
    address: addressReducer,
    chat: chatReducer,
    imageSearch: imageSearchReducer,
    relatedProducts: relatedProductsReducer,
  },
});

export default store;