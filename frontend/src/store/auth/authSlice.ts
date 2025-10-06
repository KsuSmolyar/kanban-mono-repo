import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthState } from './types';
import type { User } from '../../shared/types';
import { API_URL } from '../../shared/constants';

const initialState: AuthState = {
  user: null,
  loading: true,
  error: null,
};


// === Thunks ===

// Регистрация
export const registerUser = createAsyncThunk(
  'auth/register',
  async (
    { name, email, password }: { name: string; email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })

      if (!res.ok) {
        const error = await res.json()
        return rejectWithValue(error.message)
      }

      return await res.json()
    } catch (err) {
      console.error("Error from RegisterUser:", err)
      return rejectWithValue('Register failed')
    }
  }
)

// Логин
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        const error = await res.json()
        return rejectWithValue(error.message)
      }

      return await res.json()
    } catch {
      return rejectWithValue('Login failed')
    }
  }
)

// Логаут
export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' })
})

// Проверка сессии (refresh + me)
export const checkAuth = createAsyncThunk('auth/checkAuth', async (_, { rejectWithValue }) => {
  try {
    // обновляем токен
    const refreshRes = await fetch(`${API_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
    if (!refreshRes.ok) return rejectWithValue('No refresh')

    // получаем пользователя
    const meRes = await fetch(`${API_URL}/api/auth/me`, { credentials: 'include' })
    if (!meRes.ok) return rejectWithValue('No user')

    return await meRes.json()
  } catch {
    return rejectWithValue('Auth check failed')
  }
})


// === Slice ===

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // register
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.user = action.payload
        state.loading = false
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.error = action.payload as string
        state.loading = false
      })

      // login
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.user = action.payload
        state.loading = false
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.error = action.payload as string
        state.loading = false
      })

      // logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.loading = false
      })

      // checkAuth
      .addCase(checkAuth.pending, (state) => {
        state.loading = true
      })
      .addCase(checkAuth.fulfilled, (state, action: PayloadAction<User>) => {
        state.user = action.payload
        state.loading = false
      })
      .addCase(checkAuth.rejected, (state) => {
        state.user = null
        state.loading = false
      })
  },
});

export const { clearError } = authSlice.actions
export default authSlice.reducer;
