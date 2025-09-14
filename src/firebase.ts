import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; 
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyAf9mWkDxlanyYzomQ06cB_CDW0vIxqfmM",
    authDomain: "todoapp-94db4.firebaseapp.com",
    projectId: "todoapp-94db4",
    storageBucket: "todoapp-94db4.firebasestorage.app",
    messagingSenderId: "734523581597",
    appId: "1:734523581597:web:b945d5d34da09bd7286074"
  };

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);