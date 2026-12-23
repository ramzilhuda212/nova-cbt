// Import Firebase SDK versi terbaru (modular, ringan & cepat)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// GANTI bagian ini dengan firebaseConfig dari proyek Firebase kamu
const firebaseConfig = {
  apiKey: "AIzaSyBZ4sTlJLBQaLl6W4RyAZV_ibf5nFqip-g"",
  authDomain: "nova-cbt-985f0.firebaseapp.com",
  projectId: "nova-cbt-985f0",
  storageBucket: "nova-cbt-985f0.firebasestorage.app",
  messagingSenderId: "471579148995",
  appId: "1:471579148995:web:8886e5eb2aa5c96d131876"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
