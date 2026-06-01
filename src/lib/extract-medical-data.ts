export interface MedicalData {
  conditions: string[];
  allergies: string[];
  medications: string[];
}

const CONDITIONS = [
  "diabetes",
  "hipertensión",
  "asma",
  "epilepsia",
];

const ALLERGIES = [
  "penicilina",
  "ibuprofeno",
];

const MEDICATIONS = [
  "metformina",
  "losartán",
  "levetiracetam",
];

export function extractMedicalData(
  text: string
): MedicalData {

  const lower =
    text.toLowerCase();

  return {
    conditions:
      CONDITIONS.filter(c =>
        lower.includes(c)
      ),

    allergies:
      ALLERGIES.filter(a =>
        lower.includes(a)
      ),

    medications:
      MEDICATIONS.filter(m =>
        lower.includes(m)
      ),
  };
}