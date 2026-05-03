import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCd6WdF1jlIkPxu6oxcveFTKek2xzxMo_Y",
  authDomain: "interviewiq-84c7e.firebaseapp.com",
  projectId: "interviewiq-84c7e",
  storageBucket: "interviewiq-84c7e.firebasestorage.app",
  messagingSenderId: "1015262612862",
  appId: "1:1015262612862:web:c9a0714266a20993a3f72f",
  measurementId: "G-MJ1X24RK2H",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };
