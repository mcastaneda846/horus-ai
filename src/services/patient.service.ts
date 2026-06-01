import { db } from "../lib/firebase/admin";

export async function getPatientById(
  patientId: string
) {
  const doc = await db
    .collection("medical_records")
    .doc(patientId)
    .get();

  if (!doc.exists) {
    return null;
  }

  return doc.data();
}