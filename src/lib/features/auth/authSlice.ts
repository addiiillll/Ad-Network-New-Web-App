import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import { UserRole } from "@prisma/client"

interface User {
  id: string
  email: string
  name?: string
  role?: UserRole
  isOnboarded?: boolean
}

interface AuthState {
  user: User | null
  isLoading: boolean
  error: string | null
}

const initialState: AuthState = {
  user: null,
  isLoading: false,
  error: null,
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload
      state.error = null
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearAuth: (state) => {
      state.user = null
      state.error = null
      state.isLoading = false
    },
    updateUserOnboarding: (state, action: PayloadAction<boolean>) => {
      if (state.user) {
        state.user.isOnboarded = action.payload
      }
    },
  },
})

export const { setUser, setLoading, setError, clearAuth, updateUserOnboarding } = authSlice.actions
export default authSlice.reducer
