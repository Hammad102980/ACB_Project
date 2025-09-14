// frontend/js/firebaseConfig.js

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBFrToouJLIFqv0LhwdLWnW7Qd_Er4nXzs",
  authDomain: "intership-tracker-129.firebaseapp.com",
  projectId: "intership-tracker-129",
  storageBucket: "intership-tracker-129.firebasestorage.app",
  messagingSenderId: "516905520113",
  appId: "1:516905520113:web:7f7b03bf09fe7cd4799250",
  measurementId: "G-2B406K68Y9"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();
