import { qdrant } from "../lib/qdrant";

async function main() {
  await qdrant.createCollection(
    "medical_rag",
    {
      vectors: {
        size: 768,
        distance: "Cosine",
      },
    }
  );

  console.log(
    "Colección creada correctamente"
  );
}

main();