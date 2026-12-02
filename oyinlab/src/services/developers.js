
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "./firebase";

const developersCollection = collection(db, "developers");

export async function getDevelopers(userId) {
  const developersQuery = query(
    developersCollection,
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(developersQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function createDeveloper(developer, userId) {
  const docRef = await addDoc(developersCollection, {
    ...developer,
    userId,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function updateDeveloper(developerId, changes, userId) {
  const developerRef = doc(db, "developers", developerId);
  const current = await getDoc(developerRef);

  if (!current.exists() || current.data().userId !== userId) {
    throw new Error("You do not have permission to update this developer.");
  }

  await updateDoc(developerRef, changes);
}

export async function deleteDeveloper(developerId, userId) {
  const developerRef = doc(db, "developers", developerId);
  const current = await getDoc(developerRef);

  if (!current.exists() || current.data().userId !== userId) {
    throw new Error("You do not have permission to delete this developer.");
  }

  await deleteDoc(developerRef);
}
