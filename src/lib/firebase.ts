// This file is machine-generated - do not edit!

import {initializeApp, getApp, getApps} from 'firebase/app';
import {getAuth} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
import {getStorage} from 'firebase/storage';

const firebaseConfig = {
  projectId: 'cognito-canvas-medvl',
  appId: '1:156001472763:web:e66dc418af0ee9378d605e',
  storageBucket: 'cognito-canvas-medvl.firebasestorage.app',
  apiKey: 'AIzaSyCy8jgJeT0ZTs4mhbcm5GWK8E0-Q4wW8f0',
  authDomain: 'cognito-canvas-medvl.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '156001472763',
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export {app, auth, db, storage};
