
import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "../redux/hooks.js";

import {
  fetchTasks,
  addTask,
  editTask,
  removeTask,
} from "../redux/slices/tasksSlice.js";

export default function useTasks() {
  const dispatch = useAppDispatch();

  const {
    items: tasks,
    loading,
    mutationLoading,
    error,
  } = useAppSelector((state) => state.tasks);

  const loadTasks = useCallback(
    (userId) => dispatch(fetchTasks(userId)),
    [dispatch]
  );

  const createNewTask = useCallback(
    (task, userId) =>
      dispatch(addTask({ task, userId })).unwrap(),
    [dispatch]
  );

  const updateExistingTask = useCallback(
    (taskId, changes, userId) =>
      dispatch(editTask({ taskId, changes, userId })).unwrap(),
    [dispatch]
  );

  const deleteExistingTask = useCallback(
    (taskId, userId) => dispatch(removeTask({ taskId, userId })).unwrap(),
    [dispatch]
  );

  return {
    tasks,
    loading,
    mutationLoading,
    error,
    loadTasks,
    createNewTask,
    updateExistingTask,
    deleteExistingTask,
  };
}
