
import { useEffect, useState } from "react";
import { AuthContext } from "./auth-context.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let unsubscribe;

    Promise.all([
      import("firebase/auth"),
      import("../services/firebase-app.js"),
    ]).then(([authSdk, { auth }]) => {
      if (!active) return;
      unsubscribe = authSdk.onAuthStateChanged(auth, (currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setLoading(false);
      });
    }).catch(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  async function signup(email, password) {
    const [{ createUserWithEmailAndPassword }, { auth }] = await Promise.all([
      import("firebase/auth"),
      import("../services/firebase-app.js"),
    ]);
    return createUserWithEmailAndPassword(auth, email, password);
  }

  async function login(email, password) {
    const [{ signInWithEmailAndPassword }, { auth }] = await Promise.all([
      import("firebase/auth"),
      import("../services/firebase-app.js"),
    ]);
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function logout() {
    const [{ signOut }, { auth }] = await Promise.all([
      import("firebase/auth"),
      import("../services/firebase-app.js"),
    ]);
    return signOut(auth);
  }

  const value = { user, loading, signup, login, logout };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
