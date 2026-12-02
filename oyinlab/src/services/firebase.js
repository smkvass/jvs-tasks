import { getFirestore } from "firebase/firestore";
import { app } from "./firebase-app.js";

export const db = getFirestore(app);
