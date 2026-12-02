
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getGames } from "../../services/rawg.js";

export const fetchGames = createAsyncThunk(
  "games/fetchGames",
  async (params, { rejectWithValue, signal }) => {
    try {
      return await getGames({
        ...params,
        signal,
      });
    } catch (error) {
      if (error.name === "AbortError") {
        throw error;
      }

      return rejectWithValue(
        error.message || "Failed to load games"
      );
    }
  }
);

const gamesSlice = createSlice({
  name: "games",

  initialState: {
    items: [],
    count: 0,
    loading: false,
    error: null,
    currentRequestId: null,
  },

  reducers: {
    setGames: (state, action) => {
      state.items = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchGames.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })

      .addCase(fetchGames.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;

        state.loading = false;
        state.items = action.payload.results || [];
        state.count = action.payload.count || 0;
        state.currentRequestId = null;
      })

      .addCase(fetchGames.rejected, (state, action) => {
        if (action.meta.aborted) {
          if (state.currentRequestId === action.meta.requestId) {
            state.loading = false;
            state.currentRequestId = null;
          }
          return;
        }

        if (state.currentRequestId !== action.meta.requestId) return;

        state.loading = false;
        state.currentRequestId = null;
        state.error =
          action.payload || action.error.message || "Failed to load games";
      });
  },
});

export const { setGames } = gamesSlice.actions;

export default gamesSlice.reducer;
