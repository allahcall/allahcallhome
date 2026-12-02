import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { extractRawText } from "mammoth";
import { extractText } from "unpdf";
import { articles, pdfIsLocal } from "../src/content/articles";
import { letter } from "../src/app/campaigns/pemra-the-witches/letter";
import { searchDocs, type SearchDoc } from "../src/lib/search";
import { site } from "../src/lib/site";

type Passage = Omit<SearchDoc, "id">;

async function documentPassages(file: string, url: string, page: string): Promise<Passage[]> {
  const buffer = await readFile(file);
  const extension = path.extname(file).toLowerCase();
  if (extension === ".pdf") {
    const { text } = await extractText(new Uint8Array(buffer));
    if (text.some((value) => !value.trim())) console.warn(`Some pages of ${file} have no searchable text. Add OCR to index those pages.`);
    return text.map((text, i) => ({ url: `${url}#page=${i + 1}`, page, section: `PDF page ${i + 1}`, text }));
  }
  const text = extension === ".docx" ? (await extractRawText({ buffer })).value : buffer.toString("utf8");
  return [{ url, page, section: "", text }];
}

async function build() {
  const passages: Passage[] = searchDocs();
  passages.push(
    { url: "/contact", page: "Contact AllahCall", section: "", text: `Phone and WhatsApp: ${site.phone.display}. Email: ${site.email.display}.` },
    { url: "/campaigns/pemra-the-witches", page: "Ask PEMRA to review The Witches", section: "Campaign letter", text: letter.body },
  );
  for (const article of articles.filter(pdfIsLocal)) {
    const url = article.pdf!;
    passages.push(...await documentPassages(path.join("public", url), url, article.title));
  }

  // This folder is public. Editors can also publish documents here without creating an article.
  const folder = path.join("public", "documents");
  const files = await readdir(folder, { withFileTypes: true });
  for (const file of files) {
    if (!file.isFile() || !/\.(pdf|docx|md|txt)$/i.test(file.name)) continue;
    const title = path.parse(file.name).name.replace(/[-_]/g, " ");
    passages.push(...await documentPassages(path.join(folder, file.name), `/documents/${encodeURIComponent(file.name)}`, title));
  }

  const chunks: SearchDoc[] = [];
  for (const { page, section, url, text } of passages) {
    const words = text.trim().split(/\s+/);
    if (!words[0]) continue;
    // Overlap keeps a sentence split at the window boundary available to retrieval.
    for (let start = 0; start < words.length; start += 145) {
      chunks.push({ id: chunks.length, page, section, url, text: words.slice(start, start + 175).join(" ") });
      if (start + 175 >= words.length) break;
    }
  }
  await mkdir("build", { recursive: true });
  const target = "build/chat-library.json";
  const temporary = `${target}.${process.pid}`;
  await writeFile(temporary, JSON.stringify(chunks));
  await rename(temporary, target);
  console.log(`Indexed ${chunks.length} passages for Ask AllahCall.`);
}

build().catch((error) => { console.error(error); process.exitCode = 1; });
