import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getDashboardSummary } from '../../api/dashboardApi';
import api from '../../api/axios';

// ── Helpers ngày tháng (vanilla JS) ───────────────────────
const formatDate = (date) => date.toISOString().slice(0, 10); // "YYYY-MM-DD"
const subDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() - days);
  return d;
};

// ── Async thunk ────────────────────────────────────────────
export const fetchDashboardSummary = createAsyncThunk(
  'dashboard/fetchSummary',
  async ({ from, to } = {}, { rejectWithValue }) => {
    try {
      const res = await getDashboardSummary(from, to);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Không thể tải dữ liệu thống kê');
    }
  }
);

// Fetch AI Insight sau khi đã có summary
export const fetchAiInsight = createAsyncThunk(
  'dashboard/fetchAiInsight',
  async (summaryData, { rejectWithValue }) => {
    try {
      const res = await api.post('/admin/dashboard/ai-insight', summaryData);
      return res.data.insight;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Không thể tạo phân tích AI');
    }
  }
);

// ── Helpers: preset ranges ─────────────────────────────────
export const DATE_PRESETS = [
  { label: '7 ngày', days: 7 },
  { label: '30 ngày', days: 30 },
  { label: '90 ngày', days: 90 },
  { label: '365 ngày', days: 365 },
];

export const getPresetRange = (days) => {
  const to   = formatDate(new Date());
  const from = formatDate(subDays(new Date(), days));
  return { from, to };
};

// ── Initial state ──────────────────────────────────────────
const today = formatDate(new Date());
const default30Days = formatDate(subDays(new Date(), 30));

const initialState = {
  summary: null,
  loading: false,
  error: null,
  // AI Insight
  aiInsight: null,
  loadingAiInsight: false,
  aiInsightError: null,
  // Bộ lọc thời gian hiện tại
  filter: {
    from: default30Days,
    to: today,
    preset: 30,  // ngày đang chọn (7 | 30 | 90 | 365 | null = custom)
  },
};

// ── Slice ──────────────────────────────────────────────────
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setFilter(state, action) {
      state.filter = { ...state.filter, ...action.payload };
    },
    clearAiInsight(state) {
      state.aiInsight = null;
      state.aiInsightError = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Summary
      .addCase(fetchDashboardSummary.pending, (state) => {
        state.loading = true;
        state.error   = null;
      })
      .addCase(fetchDashboardSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload;
        // Khi lấy dữ liệu mới, xóa insight cũ
        state.aiInsight = null;
        state.aiInsightError = null;
      })
      .addCase(fetchDashboardSummary.rejected, (state, action) => {
        state.loading = false;
        state.error   = action.payload;
      })
      // Fetch AI Insight
      .addCase(fetchAiInsight.pending, (state) => {
        state.loadingAiInsight = true;
        state.aiInsightError = null;
      })
      .addCase(fetchAiInsight.fulfilled, (state, action) => {
        state.loadingAiInsight = false;
        state.aiInsight = action.payload;
      })
      .addCase(fetchAiInsight.rejected, (state, action) => {
        state.loadingAiInsight = false;
        state.aiInsightError = action.payload;
      });
  },
});

export const { setFilter, clearAiInsight } = dashboardSlice.actions;
export default dashboardSlice.reducer;
