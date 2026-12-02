
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  getDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";

const favoritesCollection = collection(db, "favorites");

export async function getFavorites(userId) {
  const favoritesQuery = query(
    favoritesCollection,
    where("userId", "==", userId)
  );

  const snapshot = await getDocs(favoritesQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function addFavorite(game, userId) {
  const favoriteRef = query(
    favoritesCollection,
    where("userId", "==", userId),
    where("gameId", "==", game.id)
  );

  const existing = await getDocs(favoriteRef);

  if (!existing.empty) {
    return;
  }

  await addDoc(favoritesCollection, {
    userId,
    gameId: game.id,
    name: game.name,
    backgroundImage: game.background_image || "",
    rating: game.rating || null,
    createdAt: serverTimestamp(),
  });
}

export async function removeFavorite(favoriteId, userId) {
  const favoriteRef = doc(db, "favorites", favoriteId);
  const current = await getDoc(favoriteRef);

  if (!current.exists() || current.data().userId !== userId) {
    throw new Error("You do not have permission to remove this favorite.");
  }

  await deleteDoc(favoriteRef);
}
