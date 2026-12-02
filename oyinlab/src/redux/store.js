
import { configureStore } from "@reduxjs/toolkit";

import gamesReducer from "./slices/gamesSlice.js";
import tasksReducer from "./slices/tasksSlice.js";
import developersReducer from "./slices/developersSlice.js";

export const store = configureStore({
  reducer: {
    games: gamesReducer,
    tasks: tasksReducer,
    developers: developersReducer,
  },
});
