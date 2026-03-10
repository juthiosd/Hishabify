import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBjBRhv0fSfJ-b587O9N6ZNtt2yqmQQOfc",
  authDomain: "hishabify-2996b.firebaseapp.com",
  projectId: "hishabify-2996b",
  storageBucket: "hishabify-2996b.firebasestorage.app",
  messagingSenderId: "1052330085752",
  appId: "1:1052330085752:web:65b4ea495959f822d84c8d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);