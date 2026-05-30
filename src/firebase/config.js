import firebase from 'firebase/compat/app';
import 'firebase/compat/database';

const firebaseConfig = {
  apiKey: "AIzaSyDmsdbmQbQVIcnpbrkJ0mI0bOIPghD_fS4",
  authDomain: "dpworld-fire-safety.firebaseapp.com",
  databaseURL: "https://dpworld-fire-safety-default-rtdb.firebaseio.com",
  projectId: "dpworld-fire-safety",
  storageBucket: "dpworld-fire-safety.firebasestorage.app",
  messagingSenderId: "377989291360",
  appId: "1:377989291360:web:d921ad0a4768aa44d25205"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const db = firebase.database();
export default firebase;
