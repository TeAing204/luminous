import axiosClient from "./axios";

const reviewApi = {
  getMyReviews: () => {
    return axiosClient.get("/profile/reviews");
  },
  createReview: (data) => {
    return axiosClient.post("/profile/reviews", data);
  },
  getProductReviews: (productId, rating, page = 0, size = 5) => {
    let url = `/public/products/${productId}/reviews?page=${page}&size=${size}`;
    if (rating) url += `&rating=${rating}`;
    return axiosClient.get(url);
  },
  getProductReviewStats: (productId) => {
    return axiosClient.get(`/public/products/${productId}/reviews/stats`);
  }
};

export default reviewApi;
