import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Email Super Admin utama
const SUPER_ADMIN_EMAIL = "novalestari1286@gmail.com";

function resolveRole(email) {
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL ? "super_admin" : "peserta";
}

// 1. Fungsi Daftar Akun Baru (Role otomatis: super_admin untuk email utama, selain itu peserta)
export async function registerUser(email, password, fullName, institution = "Sekolah Umum") {
  const userCred = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCred.user;
  const assignedRole = resolveRole(user.email);

  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    email: user.email,
    fullName: fullName,
    role: assignedRole,
    institution: institution,
    createdAt: serverTimestamp()
  });

  return { user, role: assignedRole, fullName };
}

// 2. Fungsi Login Email & Password
export async function loginUser(email, password) {
  const userCred = await signInWithEmailAndPassword(auth, email, password);
  const userDoc = await getDoc(doc(db, "users", userCred.user.uid));
  if (userDoc.exists()) {
    return { user: userCred.user, profile: userDoc.data() };
  }
  return { user: userCred.user, profile: { fullName: email.split("@")[0], role: resolveRole(email) } };
}

// 3. Fungsi Login dengan Google
export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const user = result.user;

  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const newProfile = {
      uid: user.uid,
      email: user.email,
      fullName: user.displayName || "Pengguna Google",
      role: resolveRole(user.email),
      institution: "Sekolah Umum",
      createdAt: serverTimestamp()
    };
    await setDoc(userRef, newProfile);
    return { user, profile: newProfile };
  }

  return { user, profile: userSnap.data() };
}

// 4. Fungsi Lupa Password
export async function resetPassword(email) {
  return await sendPasswordResetEmail(auth, email);
}

// 5. Fungsi Logout
export async function logoutUser() {
  return await signOut(auth);
}

// 6. Pantau Status Login Secara Realtime
export function watchAuth(callback) {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      const profile = userDoc.exists()
        ? userDoc.data()
        : { fullName: user.email?.split("@")[0] || "User", role: resolveRole(user.email || ""), email: user.email };
      callback({ user, profile });
    } else {
      callback(null);
    }
  });
}
