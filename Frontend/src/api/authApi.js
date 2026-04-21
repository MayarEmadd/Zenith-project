import axiosInstance from './axiosConfig';

export const authApi = {
  login: async (credentials) => {
    const response = await axiosInstance.post('/user/login', credentials);
    return response.data; // Expected { success, msg, token, userDetails }
  },

  signup: async (userData) => {
    const response = await axiosInstance.post('/user/signup', userData);
    return response.data;
  },

  getProfile: async () => {
    const response = await axiosInstance.get('/user/profile');
    return response.data;
  },

  forgetCode: async (email) => {
    const response = await axiosInstance.patch('/user/forgetcode', { email });
    return response.data;
  },

  resetPassword: async (data) => {
    const response = await axiosInstance.patch('/user/resetpassword', data);
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await axiosInstance.patch('/user/update', data);
    return response.data;
  },
  changePassword: async (data) => {
    const response = await axiosInstance.patch('/user/changePassword', data);
    return response.data;
  }
};
