import axiosInstance from './axiosConfig';

export const notificationApi = {
  getNotifications: async () => {
    const response = await axiosInstance.get('/notification');
    return response.data;
  },
  markAsRead: async (id) => {
    const response = await axiosInstance.patch(`/notification/${id}`);
    return response.data;
  },
  markAllAsRead: async () => {
    const response = await axiosInstance.patch('/notification/markAllAsRead');
    return response.data;
  }
};
