import { createRequire } from "node:module";
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const scriptDir = dirname(fileURLToPath(import.meta.url));
const rootDir = join(scriptDir, "..");
const distDir = join(rootDir, "dist");
const site = "https://chaosun.xyz";

const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function loadNotes() {
  const dir = join(rootDir, "src/notes/entries");
  let files = [];
  try {
    files = readdirSync(dir).filter((file) => file.endsWith(".ts"));
  } catch {
    return [];
  }

  const notes = [];
  for (const file of files) {
    const source = readFileSync(join(dir, file), "utf8");
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
    });
    const tmp = mkdtempSync(join(tmpdir(), "chaonav-note-"));
    const out = join(tmp, file.replace(/\.ts$/, ".mjs"));
    writeFileSync(out, outputText);
    notes.push({ file, href: pathToFileURL(out).href });
  }
  return notes;
}

async function readNotes() {
  const loaded = [];
  for (const entry of loadNotes()) {
    const mod = await import(entry.href);
    const note = mod.note;
    if (!note || typeof note.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(note.id)) {
      throw new Error(`${entry.file} must export note.id as a lowercase slug`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(note.date)) {
      throw new Error(`${entry.file} date must be YYYY-MM-DD`);
    }
    if (note.lang !== "en" && note.lang !== "zh") {
      throw new Error(`${entry.file} lang must be en or zh`);
    }
    loaded.push(note);
  }
  const ids = new Set();
  for (const note of loaded) {
    if (ids.has(note.id)) throw new Error(`duplicate note id ${note.id}`);
    ids.add(note.id);
  }
  return loaded.sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date < b.date ? 1 : -1));
}

function rss(notes) {
  const items = notes
    .map((note) => {
      const url = `${site}/notes/${note.id}`;
      const pub = new Date(`${note.date}T12:00:00Z`).toUTCString();
      return [
        "    <item>",
        `      <title>${escape(note.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid>${url}</guid>`,
        `      <pubDate>${pub}</pubDate>`,
        `      <description>${escape(note.summary)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");
  const body = items ? `\n${items}\n` : "\n";
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Chao Sun — Notes</title>
    <link>${site}/notes</link>
    <description>Notes I keep.</description>${body}  </channel>
</rss>
`;
}

function sitemap(notes) {
  const newest = notes[0]?.date;
  const entries = [
    ["/", ""],
    ["/notes", newest ?? ""],
    ...notes.map((note) => [`/notes/${note.id}`, note.date]),
  ];
  const body = entries
    .map(([path, lastmod]) => {
      const mod = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : "";
      return `  <url>\n    <loc>${site}${path}</loc>${mod}\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

function pageHtml(template, { title, description, path, type, missing = false }) {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(title)}</title>`);
  html = html.replace(/(name="description"\s+content=")[^"]*"/, `$1${escape(description)}"`);
  html = html.replace(/(property="og:title"\s+content=")[^"]*"/, `$1${escape(title)}"`);
  html = html.replace(/(property="og:description"\s+content=")[^"]*"/, `$1${escape(description)}"`);
  html = html.replace(/(property="og:type"\s+content=")[^"]*"/, `$1${type}"`);
  if (missing) {
    html = html.replace(/\n\s*<link rel="canonical"[^>]*>/, "");
    html = html.replace(/\n\s*<meta property="og:url"[^>]*>/, "");
    html = html.replace(
      "</head>",
      `    <meta name="robots" content="noindex" />\n  </head>`,
    );
  } else {
    const url = `${site}${path}`;
    html = html.replace(/(rel="canonical"\s+href=")[^"]*"/, `$1${url}"`);
    html = html.replace(/(property="og:url"\s+content=")[^"]*"/, `$1${url}"`);
    if (path === "/notes") {
      html = html.replace(
        "</head>",
        `    <link rel="alternate" type="application/rss+xml" title="Notes" href="${site}/notes/rss.xml" />\n  </head>`,
      );
    }
  }
  return html;
}

function writeRoute(template, routeDir, fields) {
  mkdirSync(routeDir, { recursive: true });
  writeFileSync(join(routeDir, "index.html"), pageHtml(template, fields));
}

const notes = await readNotes();
const feed = rss(notes);
const map = sitemap(notes);
mkdirSync(join(rootDir, "public/notes"), { recursive: true });
writeFileSync(join(rootDir, "public/notes/rss.xml"), feed);
writeFileSync(join(rootDir, "public/sitemap.xml"), map);

const templatePath = join(distDir, "index.html");
let template = "";
try {
  template = readFileSync(templatePath, "utf8");
} catch {
  console.log("dist/index.html is not built yet; wrote public/notes/rss.xml and public/sitemap.xml only");
  process.exit(0);
}

mkdirSync(join(distDir, "projects"), { recursive: true });
copyFileSync(templatePath, join(distDir, "projects/index.html"));

writeRoute(template, join(distDir, "notes"), {
  title: "Notes — Chao Sun",
  description: "Notes I keep.",
  path: "/notes",
  type: "website",
});
writeFileSync(join(distDir, "notes/rss.xml"), feed);
writeFileSync(join(distDir, "sitemap.xml"), map);
writeFileSync(
  join(distDir, "404.html"),
  pageHtml(template, {
    title: "No such page. — Chao Sun",
    description: "This address is not on the site.",
    path: "/",
    type: "website",
    missing: true,
  }),
);

for (const note of notes) {
  writeRoute(template, join(distDir, "notes", note.id), {
    title: `${note.title} — Chao Sun`,
    description: note.summary,
    path: `/notes/${note.id}`,
    type: "article",
  });
}
