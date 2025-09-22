import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyC1pe_bjtKhTKHPOA1k-SNlWReg5u62gdM",
  authDomain: "naysha-73fac.firebaseapp.com",
  databaseURL: "https://naysha-73fac-default-rtdb.firebaseio.com",
  projectId: "naysha-73fac",
  storageBucket: "naysha-73fac.firebasestorage.app",
  messagingSenderId: "775642299261",
  appId: "1:775642299261:web:790a212ad1e3446fba2a14",
  measurementId: "G-T44WJGGDKR",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = initializeFirestore(app, {
  localCache: persistentLocalCache(),
});

export const analytics = getAnalytics(app);
