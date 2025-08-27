import { createSlice, PayloadAction } from "@reduxjs/toolkit"

interface DashboardStats {
  impressions: number
  clicks: number
  conversions: number
  revenue: number
  ctr: number
  conversionRate: number
}

interface DashboardState {
  stats: DashboardStats
  isLoading: boolean
  error: string | null
  dateRange: {
    from: Date
    to: Date
  }
}

const initialState: DashboardState = {
  stats: {
    impressions: 0,
    clicks: 0,
    conversions: 0,
    revenue: 0,
    ctr: 0,
    conversionRate: 0,
  },
  isLoading: false,
  error: null,
  dateRange: {
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    to: new Date(),
  },
}

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setStats: (state, action: PayloadAction<DashboardStats>) => {
      state.stats = action.payload
      state.error = null
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    setDateRange: (state, action: PayloadAction<{ from: Date; to: Date }>) => {
      state.dateRange = action.payload
    },
  },
})

export const { setStats, setLoading, setError, setDateRange } = dashboardSlice.actions
export default dashboardSlice.reducer
