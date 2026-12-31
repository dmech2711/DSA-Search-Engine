import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { API_URL } from "../../config.js";


const initialState = {
  solvedProblems: [],
  solvedProblemsCount: 0,
  currentStreak: 0,
  maxStreak: 0,
  calendar: {},
};

// 1. Dashboard data fetch thunk
export const fetchDashboardData = createAsyncThunk(
  "dashboard/fetchDashboardData",
  async () => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const [solvedRes, streakRes] = await Promise.all([
      fetch(`${API_URL}/solved/`, { headers }),
      fetch(`${API_URL}/solved/streak`, { headers }),
    ]);

    if (!solvedRes.ok || !streakRes.ok) {
      throw new Error("Failed to fetch dashboard data");
    }

    const solvedData = await solvedRes.json();
    const streakData = await streakRes.json();

    return {
      solvedProblems: solvedData.SolvedProblems || [],
      solvedProblemsCount: solvedData.solvedCount || 0,
      currentStreak: streakData.currentStreak || 0,
      maxStreak: streakData.maxStreak || 0,
      calendar: streakData.calendar || {},
    };
  }
);

// 2. Toggle solved problem thunk
export const toggleSolvedProblem = createAsyncThunk(
  "dashboard/toggleSolvedProblem",
  async ({ PID, solved }, { dispatch }) => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/solved/toggle`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ PID, solved }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to toggle solved problem");
    }

    // Backend update thaya pachi fresh streak + count + solved list lai lo
    dispatch(fetchDashboardData());

    return { PID, solved: data.solved };
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setDashboardData: (state, action) => {
      state.solvedProblems = action.payload.solvedProblems;
      state.solvedProblemsCount = action.payload.solvedProblemsCount;
      state.currentStreak = action.payload.currentStreak;
      state.maxStreak = action.payload.maxStreak;
      state.calendar = action.payload.calendar;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchDashboardData.fulfilled, (state, action) => {
      state.solvedProblems = action.payload.solvedProblems;
      state.solvedProblemsCount = action.payload.solvedProblemsCount;
      state.currentStreak = action.payload.currentStreak;
      state.maxStreak = action.payload.maxStreak;
      state.calendar = action.payload.calendar;
    });
  },
});

export const { setDashboardData } = dashboardSlice.actions;
export default dashboardSlice.reducer;