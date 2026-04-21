import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { taskApi } from '../../api/taskApi';

const initialState = {
  tasks: [],
  loading: false,
  error: null,
};

// Async Thunks
export const fetchBoardTasks = createAsyncThunk('task/fetchByBoard', async (boardId, { rejectWithValue }) => {
  try {
    const data = await taskApi.getBoardTasks(boardId);
    return data.tasks || [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to fetch tasks');
  }
});

export const fetchMyTasks = createAsyncThunk('task/fetchMine', async (_, { rejectWithValue }) => {
  try {
    const data = await taskApi.getMyTasks();
    return data.tasks || [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to fetch your tasks');
  }
});

export const createTask = createAsyncThunk('task/create', async (taskData, { rejectWithValue }) => {
  try {
    const data = await taskApi.createTask(taskData);
    return data.results?.task || data.task;
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to create task');
  }
});

export const updateTask = createAsyncThunk('task/update', async ({ taskId, data }, { rejectWithValue }) => {
  try {
    const res = await taskApi.updateTask({ taskId, data });
    return res.results?.task || res.task;
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to update task');
  }
});

export const deleteTask = createAsyncThunk('task/delete', async (taskId, { rejectWithValue }) => {
  try {
    await taskApi.deleteTask(taskId);
    return taskId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to delete task');
  }
});

const taskSlice = createSlice({
  name: 'task',
  initialState,
  reducers: {
    clearTasks: (state) => {
      state.tasks = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoardTasks.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBoardTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchBoardTasks.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      .addCase(fetchMyTasks.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchMyTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload;
      })
      .addCase(fetchMyTasks.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      .addCase(createTask.fulfilled, (state, action) => {
        if (action.payload) state.tasks.push(action.payload);
      })
      
      .addCase(updateTask.fulfilled, (state, action) => {
        if (action.payload) {
          const index = state.tasks.findIndex(t => t._id === action.payload._id);
          if (index !== -1) {
            state.tasks[index] = action.payload;
          }
        }
      })
      
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter(t => t._id !== action.payload);
      });
  }
});

export const { clearTasks } = taskSlice.actions;
export default taskSlice.reducer;
