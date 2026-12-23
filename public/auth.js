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

// 1. Fungsi Daftar Akun Baru + Simpan Role ke Firestore
export async function registerUser(email, password, fullName, role = "peserta", institution = "Sekolah Umum") {
  const userCred = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCred.user;

  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    email: user.email,
    fullName: fullName,
    role: role, // 'super_admin' | 'guru' | 'pengawas' | 'peserta'
    institution: institution,
    createdAt: serverTimestamp()
  });

  return { user, role, fullName };
}

// 2. Fungsi Login Email & Password
export async function loginUser(email, password) {
  const userCred = await signInWithEmailAndPassword(auth, email, password);
  const userDoc = await getDoc(doc(db, "users", userCred.user.uid));
  if (userDoc.exists()) {
    return { user: userCred.user, profile: userDoc.data() };
  }
  return { user: userCred.user, profile: { fullName: email.split("@")[0], role: "peserta" } };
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
      role: "peserta",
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
        : { fullName: user.email?.split("@")[0] || "User", role: "peserta", email: user.email };
      callback({ user, profile });
    } else {
      callback(null);
    }
  });
}
