import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { notificationApi } from '../../api/notificationApi';

export const fetchNotifications = createAsyncThunk('notification/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await notificationApi.getNotifications();
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to fetch notifications');
  }
});

export const markAsReadThunk = createAsyncThunk('notification/markRead', async (id, { rejectWithValue }) => {
  try {
    return await notificationApi.markAsRead(id);
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to mark as read');
  }
});

export const markAllReadThunk = createAsyncThunk('notification/markAllRead', async (_, { rejectWithValue }) => {
  try {
    return await notificationApi.markAllAsRead();
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to mark all as read');
  }
});

const notificationSlice = createSlice({
  name: 'notification',
  initialState: {
    items: [],
    unreadCount: 0,
    loading: false,
    error: null
  },
  reducers: {
    addNotification: (state, action) => {
      // Avoid duplicate notifications if socket fires multiple times
      const exists = state.items.find(n => n._id === action.payload._id);
      if (!exists) {
        state.items.unshift(action.payload);
        state.unreadCount += 1;
      }
    },
    clearNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => { state.loading = true; })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.results?.notifications || [];
        state.unreadCount = action.payload.unreadCount || 0;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(markAllReadThunk.fulfilled, (state) => {
        state.unreadCount = 0;
        state.items = state.items.map(n => ({ ...n, isRead: true }));
      });
  }
});

export const { addNotification, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
