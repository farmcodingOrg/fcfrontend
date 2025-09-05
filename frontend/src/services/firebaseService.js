import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/database';
import 'firebase/compat/storage';
import { FIREBASE_CONFIG } from '../constants';

let auth, db, storage;
const isFirebaseConfigured = FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.apiKey !== "YOUR_API_KEY";

if (isFirebaseConfigured) {
  if (!firebase.apps.length) {
    firebase.initializeApp(FIREBASE_CONFIG);
  }
  auth = firebase.auth();
  db = firebase.database();
  storage = firebase.storage();
}

export { auth, db, storage, isFirebaseConfigured };
