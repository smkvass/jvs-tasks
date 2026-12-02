
import { useCallback } from "react";

import { useAppDispatch, useAppSelector } from "../redux/hooks.js";
import { fetchGames } from "../redux/slices/gamesSlice.js";

export default function useGames() {
  const dispatch = useAppDispatch();

  const {
    items: games,
    count,
    loading,
    error,
  } = useAppSelector((state) => state.games);

  const loadGames = useCallback(
    (params = {}) => dispatch(fetchGames(params)),
    [dispatch]
  );

  return {
    games,
    count,
    loading,
    error,
    loadGames,
  };
}
