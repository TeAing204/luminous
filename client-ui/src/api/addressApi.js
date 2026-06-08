import axiosClient from "./axios";

const addressApi = {
  getMyAddresses: () => {
    return axiosClient.get("/profile/addresses");
  },
  createAddress: (data) => {
    return axiosClient.post("/profile/addresses", data);
  },
  updateAddress: (id, data) => {
    return axiosClient.put(`/profile/addresses/${id}`, data);
  },
  deleteAddress: (id) => {
    return axiosClient.delete(`/profile/addresses/${id}`);
  },
  setDefaultAddress: (id) => {
    return axiosClient.patch(`/profile/addresses/${id}/default`);
  }
};

export default addressApi;
