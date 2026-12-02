
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Fetch tasks
export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async (userId, { rejectWithValue }) => {
    try {
      const { getTasks } = await import("../../services/tasks.js");
      return await getTasks(userId);
    } catch (error) {
      return rejectWithValue(error.message || "Failed to load tasks");
    }
  }
);

// Add task
export const addTask = createAsyncThunk(
  "tasks/addTask",
  async ({ task, userId }, { rejectWithValue }) => {
    try {
      const { createTask } = await import("../../services/tasks.js");
      const id = await createTask(task, userId);
      return { ...task, id };
    } catch (error) {
      return rejectWithValue(error.message || "Failed to add task");
    }
  }
);

// Edit task
export const editTask = createAsyncThunk(
  "tasks/editTask",
  async ({ taskId, changes, userId }, { rejectWithValue }) => {
    try {
      const { updateTask } = await import("../../services/tasks.js");
      await updateTask(taskId, changes, userId);
      return { id: taskId, ...changes };
    } catch (error) {
      return rejectWithValue(error.message || "Failed to update task");
    }
  }
);

// Delete task
export const removeTask = createAsyncThunk(
  "tasks/removeTask",
  async ({ taskId, userId }, { rejectWithValue }) => {
    try {
      const { deleteTask } = await import("../../services/tasks.js");
      await deleteTask(taskId, userId);
      return taskId;
    } catch (error) {
      return rejectWithValue(error.message || "Failed to delete task");
    }
  }
);

const tasksSlice = createSlice({
  name: "tasks",

  initialState: {
    items: [],
    loading: false,
    mutationLoading: false,
    error: null,
    currentUserId: null,
  },

  reducers: {
    clearTasksError: (state) => {
      state.error = null;
    },
    clearTasks: (state) => {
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
      .addCase(fetchTasks.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.currentUserId = action.meta.arg;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        if (state.currentUserId !== action.meta.arg) return;
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        if (state.currentUserId !== action.meta.arg) return;
        state.loading = false;
        state.error = action.payload || action.error.message;
      })

      // Add
      .addCase(addTask.pending, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(addTask.fulfilled, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.items.unshift(action.payload);
      })
      .addCase(addTask.rejected, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.error = action.payload || action.error.message;
      })

      // Edit
      .addCase(editTask.pending, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(editTask.fulfilled, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;

        const index = state.items.findIndex(
          (task) => task.id === action.payload.id
        );

        if (index !== -1) {
          state.items[index] = {
            ...state.items[index],
            ...action.payload,
          };
        }
      })
      .addCase(editTask.rejected, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.error = action.payload || action.error.message;
      })

      // Delete
      .addCase(removeTask.pending, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(removeTask.fulfilled, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.items = state.items.filter(
          (task) => task.id !== action.payload
        );
      })
      .addCase(removeTask.rejected, (state, action) => {
        if (state.currentUserId !== action.meta.arg.userId) return;
        state.mutationLoading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearTasksError, clearTasks } = tasksSlice.actions;

export default tasksSlice.reducer;
