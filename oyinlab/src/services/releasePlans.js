import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

function getPlanRef(userId, gameKey) {
  const safeKey = encodeURIComponent(String(gameKey)).slice(0, 180);
  return doc(db, "releasePlans", `${userId}_${safeKey}`);
}

export async function getReleasePlan(userId, gameKey) {
  const snapshot = await getDoc(getPlanRef(userId, gameKey));
  if (!snapshot.exists()) return null;

  const plan = snapshot.data();
  if (plan.userId !== userId) {
    throw new Error("You do not have permission to view this release plan.");
  }

  return { id: snapshot.id, ...plan };
}

export async function saveReleasePlan(userId, gameKey, plan) {
  const ref = getPlanRef(userId, gameKey);
  const existing = await getDoc(ref);

  if (existing.exists() && existing.data().userId !== userId) {
    throw new Error("You do not have permission to update this release plan.");
  }

  await setDoc(ref, {
    ...plan,
    userId,
    gameKey: String(gameKey),
    updatedAt: serverTimestamp(),
    ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
  }, { merge: true });

  return ref.id;
}
