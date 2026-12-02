
import { useLayoutEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { useAppDispatch } from "../redux/hooks.js";
import { clearTasks } from "../redux/slices/tasksSlice.js";
import { clearDevelopers } from "../redux/slices/developersSlice.js";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const dispatch = useAppDispatch();
  const previousUserId = useRef(user?.uid);

  useLayoutEffect(() => {
    if (previousUserId.current !== user?.uid) {
      dispatch(clearTasks());
      dispatch(clearDevelopers());
      previousUserId.current = user?.uid;
    }
  }, [user?.uid, dispatch]);

  if (loading) {
    return <div className="loading-screen">Loading OyinLab...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
