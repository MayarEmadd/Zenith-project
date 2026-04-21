import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../../api/authApi';

// Initial state checks local storage wrapper for persistence
const token = localStorage.getItem('token');
const userStr = localStorage.getItem('user');
let user = null;
try {
  if (userStr) user = JSON.parse(userStr);
} catch (error) {
  console.error("Failed to parse user from local storage");
}

const initialState = {
  user: user,
  token: token,
  isAuthenticated: !!token,
  loading: false,
  error: null,
};

// Async Thunks
export const loginThunk = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const data = await authApi.login(credentials);
    // Assuming backend returns { success: true, token: "...", user: {...} } OR it might just return token and we need profile
    // From backend schema, it likely returns { success, msg, results: "token" } or similar. If no User detail is there, we'll fetch profile later
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.msg || 'Login failed');
  }
});

export const signupThunk = createAsyncThunk('auth/signup', async (userData, { rejectWithValue }) => {
  try {
    const data = await authApi.signup(userData);
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.msg || 'Signup failed');
  }
});

export const updateProfileThunk = createAsyncThunk('auth/updateProfile', async (data, { rejectWithValue }) => {
  try {
    const res = await authApi.updateProfile(data);
    return res.results?.user || res.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to update profile');
  }
});

export const resetPasswordThunk = createAsyncThunk('auth/resetPassword', async (data, { rejectWithValue }) => {
  try {
    const res = await authApi.resetPassword(data);
    return res;
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to reset password');
  }
});

export const changePasswordThunk = createAsyncThunk('auth/changePassword', async (data, { rejectWithValue }) => {
  try {
    const res = await authApi.changePassword(data);
    return res;
  } catch (err) {
    return rejectWithValue(err.response?.data?.msg || 'Failed to change password');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    clearError: (state) => {
      state.error = null;
    },
    setCredentials: (state, action) => {
       const { user, token } = action.payload;
       state.user = user;
       state.token = token;
       state.isAuthenticated = !!token;
       if (token) localStorage.setItem('token', token);
       if (user) localStorage.setItem('user', JSON.stringify(user));
    }
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        // Backend returns: { success: true, results: { token, refreshToken, user: {...} } }
        const { token, user } = action.payload.results || {};
        if (token) {
           state.token = token;
           state.isAuthenticated = true;
           localStorage.setItem('token', token);
        }
        if (user) {
           state.user = user;
           localStorage.setItem('user', JSON.stringify(user));
        }
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Signup
      .addCase(signupThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupThunk.fulfilled, (state) => {
        state.loading = false;
        // Signup usually doesn't log in immediately in many flows, wait for email activation or just redirect to login
      })
      .addCase(signupThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateProfileThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        localStorage.setItem('user', JSON.stringify(action.payload));
      })
      .addCase(updateProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError, setCredentials } = authSlice.actions;
export default authSlice.reducer;
