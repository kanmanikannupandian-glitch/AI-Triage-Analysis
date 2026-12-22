import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';

// SwasthyaAI Firebase Project Config (set VITE_FIREBASE_* env vars to enable Firestore chat)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const db = app ? getFirestore(app) : null;

/**
 * Send a real-time message to Firestore for a specific consultation room
 * @param {string} roomId - Scoped room ID (e.g. consultation_101)
 * @param {string} senderName - Name of patient or doctor
 * @param {string} senderRole - 'PATIENT' or 'DOCTOR'
 * @param {string} text - Message text
 */
export const sendMessage = async (roomId, senderName, senderRole, text) => {
  if (!text || !text.trim() || !db) return;
  try {
    const chatRef = collection(db, 'consultations', String(roomId), 'messages');
    await addDoc(chatRef, {
      senderName,
      senderRole,
      text: text.trim(),
      timestamp: serverTimestamp(),
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn("Firestore save fallback:", err);
  }
};

/**
 * Listen to real-time chat messages for a specific consultation room
 * @param {string} roomId - Scoped room ID (e.g. consultation_101)
 * @param {function} callback - Receives array of messages
 * @returns {function} Unsubscribe function
 */
export const subscribeToMessages = (roomId, callback) => {
  if (!db) {
    return () => {};
  }
  try {
    const chatRef = collection(db, 'consultations', String(roomId), 'messages');
    const q = query(chatRef, orderBy('createdAt', 'asc'));
    
    return onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(messages);
    }, (error) => {
      console.warn("Firestore subscription fallback listener:", error);
    });
  } catch (err) {
    console.warn("Firestore error:", err);
    return () => {};
  }
};
