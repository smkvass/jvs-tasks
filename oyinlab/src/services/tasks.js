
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

const tasksCollection = collection(db, "tasks");

export async function getTasks(userId) {
  const tasksQuery = query(
    tasksCollection,
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(tasksQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function createTask(task, userId) {
  const docRef = await addDoc(tasksCollection, {
    ...task,
    userId,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function updateTask(taskId, changes, userId) {
  const taskRef = doc(db, "tasks", taskId);
  const current = await getDoc(taskRef);

  if (!current.exists() || current.data().userId !== userId) {
    throw new Error("You do not have permission to update this task.");
  }

  await updateDoc(taskRef, changes);
}

export async function deleteTask(taskId, userId) {
  const taskRef = doc(db, "tasks", taskId);
  const current = await getDoc(taskRef);

  if (!current.exists() || current.data().userId !== userId) {
    throw new Error("You do not have permission to delete this task.");
  }

  await deleteDoc(taskRef);
}
