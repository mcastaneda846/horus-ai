import { prisma } from "../lib/prisma";

export async function getPatientById(
  userId: string
) {
  const profile =
    await prisma.medical_profile.findUnique({
      where: {
        user_id: userId,
      },
    });

  const allergies =
    await prisma.allergies.findMany({
      where: {
        user_id: userId,
      },
    });

  const conditions =
    await prisma.chronic_conditions.findMany({
      where: {
        user_id: userId,
      },
    });

  const history =
    await prisma.medical_history.findMany({
      where: {
        user_id: userId,
      },
    });

  return {
    profile,
    allergies,
    conditions,
    history,
  };
}