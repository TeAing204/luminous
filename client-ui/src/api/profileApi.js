import axiosClient from "./axios";

const profileApi = {
  getMyProfile: () => {
    return axiosClient.get("/profile");
  },
  updateProfile: (data) => {
    return axiosClient.put("/profile", data);
  },
  changePassword: (data) => {
    return axiosClient.put("/profile/password", data);
  },
};

export default profileApi;
