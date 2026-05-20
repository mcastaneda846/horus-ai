import fs from "fs";
import path from "path";

import { saveDocument }
from "../lib/rag";

async function main() {
  const docsPath = path.join(
    process.cwd(),
    "src/medical-docs"
  );

  const files =
    fs.readdirSync(docsPath);

  let id = 1;

  for (const file of files) {
    const filePath = path.join(
      docsPath,
      file
    );

    const content =
      fs.readFileSync(
        filePath,
        "utf-8"
      );

    await saveDocument(
      id,
      content
    );

    console.log(
      `Documento procesado: ${file}`
    );

    id++;
  }

  console.log(
    "Ingestión completada"
  );
}

main();