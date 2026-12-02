
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Fetch developers
export const fetchDevelopers = createAsyncThunk(
  "developers/fetchDevelopers",
  async (userId, { rejectWithValue }) => {
    try {
      const { getDevelopers } = await import("../../services/developers.js");
      return await getDevelopers(userId);
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to load developers"
      );
    }
  }
);

// Add developer
export const addDeveloper = createAsyncThunk(
  "developers/addDeveloper",
  async ({ developer, userId }, { rejectWithValue }) => {
    try {
      const { createDeveloper } = await import("../../services/developers.js");
      const id = await createDeveloper(developer, userId);
      return { ...developer, id };
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to add developer"
      );
    }
  }
);

// Edit developer
export const editDeveloper = createAsyncThunk(
  "developers/editDeveloper",
  async ({ developerId, changes, userId }, { rejectWithValue }) => {
    try {
      const { updateDeveloper } = await import("../../services/developers.js");
      await updateDeveloper(developerId, changes, userId);
      return { id: developerId, ...changes };
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to update developer"
      );
    }
  }
);

// Delete developer
export const removeDeveloper = createAsyncThunk(
  "developers/removeDeveloper",
  async ({ developerId, userId }, { rejectWithValue }) => {
    try {
      const { deleteDeveloper } = await import("../../services/developers.js");
      await deleteDeveloper(developerId, userId);
      return developerId;
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to delete developer"
      );
    }
  }
);

const developersSlice = createSlice({
  name: "developers",

  initialState: {
    items: [],
    loading: false,
    mutationLoading: false,
    error: null,
    currentUserId: null,
  },

  reducers: {
    clearDevelopersError: (state) => {
      state.error = null;
    },
    clearDevelopers: (state) => {
      state.items = [];
      state.loading = false;
      state.mutationLoading = false;
      state.error = null;
      state.currentUserId = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchDevelopers.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.currentUserId = action.meta.arg;
      })
      .addCase(fetchDevelopers.fulfilled, (state, action) => {
        if (state.currentUserId !== action.meta.arg) return;
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchDevelopers.rejected, (state, action) => {
        if (state.currentUserId !== action.meta.arg) return;
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Add
      .addCase(addDeveloper.pending, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(addDeveloper.fulfilled, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.items.unshift(action.payload);
      })
      .addCase(addDeveloper.rejected, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.error = action.payload || action.error.message;
      })

      // Edit
      .addCase(editDeveloper.pending, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(editDeveloper.fulfilled, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;

        const index = state.items.findIndex(
          (developer) => developer.id === action.payload.id
        );

        if (index !== -1) {
          state.items[index] = {
            ...state.items[index],
            ...action.payload,
          };
        }
      })
      .addCase(editDeveloper.rejected, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.error = action.payload || action.error.message;
      })

      // Delete
      .addCase(removeDeveloper.pending, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(removeDeveloper.fulfilled, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.items = state.items.filter(
          (developer) => developer.id !== action.payload
        );
      })
      .addCase(removeDeveloper.rejected, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearDevelopersError, clearDevelopers } = developersSlice.actions;

export default developersSlice.reducer;
