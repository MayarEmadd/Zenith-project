import axiosInstance from './axiosConfig';

export const boardApi = {
  getBoards: async () => {
    const response = await axiosInstance.get('/board');
    return response.data;
  },

  getBoard: async (boardId) => {
    const response = await axiosInstance.get(`/board/${boardId}`);
    return response.data;
  },

  createBoard: async (data) => {
    const response = await axiosInstance.post('/board', data);
    return response.data;
  },

  updateBoard: async ({ boardId, data }) => {
    const response = await axiosInstance.patch(`/board/${boardId}`, data);
    return response.data;
  },

  deleteBoard: async (boardId) => {
    const response = await axiosInstance.delete(`/board/${boardId}`);
    return response.data;
  }
};

export const listApi = {
  getLists: async (boardId) => {
    const response = await axiosInstance.get(`/list/board/${boardId}`);
    return response.data;
  },

  createList: async (data) => {
    const response = await axiosInstance.post('/list', data);
    return response.data;
  },

  updateList: async ({ listId, title }) => {
    const response = await axiosInstance.patch(`/list/${listId}`, { title });
    return response.data;
  },

  deleteList: async (listId) => {
    const response = await axiosInstance.delete(`/list/${listId}`);
    return response.data;
  }
};
