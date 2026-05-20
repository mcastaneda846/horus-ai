import { qdrant } from "./qdrant";
import { createEmbedding } from "./embeddings";

const COLLECTION_NAME = "medical_rag";

export async function saveDocument(
  id: number,
  text: string
) {
  const embedding =
    await createEmbedding(text);

  await qdrant.upsert(COLLECTION_NAME, {
    points: [
      {
        id,
        vector: embedding,
        payload: {
          text,
        },
      },
    ],
  });
}

export async function searchContext(
  query: string
): Promise<string[]> {
  const embedding =
    await createEmbedding(query);

  const results =
    await qdrant.search(
      COLLECTION_NAME,
      {
        vector: embedding,
        limit: 5,
      }
    );

  return results.map(
    (item) => item.payload?.text as string
  );
}