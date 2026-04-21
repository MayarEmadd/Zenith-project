import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { boardApi, listApi } from '../../api/boardApi';

const initialState = {
  boards: [],
  activeBoard: null,
  lists: [], // Lists for the currently active board
  loading: false,
  error: null,
};

// --- Boards Thunks ---
export const fetchBoards = createAsyncThunk('board/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const data = await boardApi.getBoards();
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to fetch boards');
  }
});

export const fetchBoardDetails = createAsyncThunk('board/fetchOne', async (boardId, { rejectWithValue }) => {
  try {
    // Fetch board info and its lists in parallel
    const [boardRes, listsRes] = await Promise.all([
      boardApi.getBoard(boardId),
      listApi.getLists(boardId)
    ]);
    return { 
      board: boardRes.results?.board, 
      lists: listsRes.results?.lists || [] 
    };
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to fetch board details');
  }
});

export const createBoard = createAsyncThunk('board/create', async (boardData, { rejectWithValue }) => {
  try {
    const res = await boardApi.createBoard(boardData);
    return res.results?.board;
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to create board');
  }
});

// --- Lists Thunks ---
export const createList = createAsyncThunk('list/create', async (listData, { rejectWithValue }) => {
  try {
    const res = await listApi.createList(listData);
    return res.results?.list;
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to create list');
  }
});

const boardSlice = createSlice({
  name: 'board',
  initialState,
  reducers: {
    clearActiveBoard: (state) => {
      state.activeBoard = null;
      state.lists = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All Boards
      .addCase(fetchBoards.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBoards.fulfilled, (state, action) => {
        state.loading = false;
        // Backend returns results: { boards: [] }
        state.boards = action.payload.results?.boards || []; 
      })
      .addCase(fetchBoards.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      // Fetch Board Details
      .addCase(fetchBoardDetails.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBoardDetails.fulfilled, (state, action) => {
        state.loading = false;
        // action.payload is { board, lists } from our Thunk's return
        state.activeBoard = action.payload.board;
        state.lists = action.payload.lists;
      })
      .addCase(fetchBoardDetails.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      
      // Create Board
      .addCase(createBoard.fulfilled, (state, action) => {
        if (action.payload) {
          state.boards.push(action.payload);
        }
      })
      
      // Create List
      .addCase(createList.fulfilled, (state, action) => {
        if (action.payload) {
          state.lists.push(action.payload);
        }
      });
  }
});

export const { clearActiveBoard } = boardSlice.actions;
export default boardSlice.reducer;
