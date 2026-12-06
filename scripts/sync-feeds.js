import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import yaml from "js-yaml";
import { SaxesParser } from "saxes";

const configPath = new URL("../config/feeds.yaml", import.meta.url);
const publicDirectory = new URL("../public/", import.meta.url);
const snapshotPath = new URL("feeds.json", publicDirectory);
const temporaryPath = new URL(`.feeds-${randomUUID()}.tmp`, publicDirectory);
const atomNamespace = "http://www.w3.org/2005/Atom";

async function downloadFeed(feed) {
  try {
    const response = await fetch(feed.url, { signal: AbortSignal.timeout(30_000) });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const xml = await response.text();
    const parser = new SaxesParser({ xmlns: true });
    let root;
    parser.on("opentag", (tag) => {
      root ??= tag;
    });
    parser.write(xml).close();

    if (root?.local !== "feed" || root.uri !== atomNamespace) {
      throw new Error("A resposta não é um feed Atom.");
    }

    return { name: feed.name, xml };
  } catch (error) {
    throw new Error(`Falha ao baixar o feed ${feed.name} (${feed.url}): ${error.message}`, { cause: error });
  }
}

const config = yaml.load(await readFile(configPath, "utf8"));
if (!Array.isArray(config?.feeds) || config.feeds.length === 0) {
  throw new Error("Nenhum feed configurado em config/feeds.yaml.");
}
for (const feed of config.feeds) {
  if (typeof feed?.name !== "string" || !feed.name.trim() || typeof feed.url !== "string" || !feed.url.trim()) {
    throw new Error("Cada feed precisa ter name e url em config/feeds.yaml.");
  }
}

const feeds = await Promise.all(config.feeds.map(downloadFeed));
await mkdir(publicDirectory, { recursive: true });
try {
  await writeFile(temporaryPath, JSON.stringify(feeds));
  await rename(temporaryPath, snapshotPath);
} finally {
  await rm(temporaryPath, { force: true });
}

console.log(`${feeds.length} feed(s) sincronizado(s).`);
