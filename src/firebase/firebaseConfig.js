// src/firebase/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";


// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCoT2n7T-zQ6-DvW7BGhOYxXmbRWbpVL_Q",
  authDomain: "focusboard-141.firebaseapp.com",
  projectId: "focusboard-141",
  storageBucket: "focusboard-141.firebasestorage.app",
  messagingSenderId: "1079139294931",
  appId: "1:1079139294931:web:83fac114d8bf73f49c7e26"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };