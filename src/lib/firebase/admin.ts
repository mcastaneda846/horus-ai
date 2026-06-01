import admin from "firebase-admin";
import serviceAccount from "../../../horus-64e3b-firebase-adminsdk-fbsvc-0fbc87692a.json";

const firebaseConfig = serviceAccount as admin.ServiceAccount;

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(firebaseConfig),
  });
}

export const db = admin.firestore();