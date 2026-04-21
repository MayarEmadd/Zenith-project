import axiosInstance from './axiosConfig';

export const taskApi = {
  getBoardTasks: async (boardId) => {
    const response = await axiosInstance.get(`/task?boardId=${boardId}`);
    return response.data;
  },

  getMyTasks: async () => {
    const response = await axiosInstance.get('/task');
    return response.data;
  },

  createTask: async (data) => {
    const response = await axiosInstance.post('/task', data);
    return response.data;
  },

  updateTask: async ({ taskId, data }) => {
    const response = await axiosInstance.patch(`/task/${taskId}`, data);
    return response.data;
  },

  deleteTask: async (taskId) => {
    const response = await axiosInstance.delete(`/task/${taskId}`);
    return response.data;
  }
};
