// Generate robots.txt, sitemap.xml, rss.xml, llms.txt and llms-full.txt into public/ from content files.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { experience, projects, stack, extra, links } from "../src/data.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const SITE = "https://sujalmaheshwari.com";

// Normalised to LF: content checked out with CRLF line endings otherwise never matches the frontmatter fence.
function read(file) {
  const raw = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const fm = {};
  if (m) {
    for (const line of m[1].split("\n")) {
      const i = line.indexOf(":");
      if (i > -1)
        fm[line.slice(0, i).trim()] = line
          .slice(i + 1)
          .trim()
          .replace(/^["']|["']$/g, "");
    }
  }
  return { fm, body: m ? raw.slice(m[0].length) : raw };
}

function collect(dir) {
  const d = resolve(root, "src/content", dir);
  return readdirSync(d)
    .filter((n) => n.endsWith(".mdx"))
    .map((n) => ({ slug: n.replace(/\.mdx$/, ""), ...read(resolve(d, n)) }));
}

const posts = collect("writing");
const work = collect("work");

const routes = [
  { loc: "/", pri: "1.0" },
  { loc: "/writing", pri: "0.7" },
  ...work.map((w) => ({ loc: `/work/${w.slug}`, pri: "0.8" })),
  ...posts.map((p) => ({ loc: `/writing/${p.slug}`, pri: "0.6", date: p.fm.date })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) =>
      `  <url><loc>${SITE}${r.loc}</loc>${r.date ? `<lastmod>${r.date}</lastmod>` : ""}<priority>${r.pri}</priority></url>`
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Sitemap: ${SITE}/sitemap.xml
`;

const rssItems = posts
  .sort((a, b) => new Date(b.fm.date || 0) - new Date(a.fm.date || 0))
  .map(
    (p) => `    <item>
      <title>${escapeXml(p.fm.title || p.slug)}</title>
      <link>${SITE}/writing/${p.slug}</link>
      <guid>${SITE}/writing/${p.slug}</guid>
      ${p.fm.date ? `<pubDate>${new Date(p.fm.date).toUTCString()}</pubDate>` : ""}
      <description>${escapeXml(p.fm.summary || "")}</description>
    </item>`
  )
  .join("\n");

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
    <title>Sujal Maheshwari — Writing</title>
    <link>${SITE}/writing</link>
    <description>Notes on LLMs, agents, and systems engineering.</description>
${rssItems}
</channel></rss>
`;

function escapeXml(s) {
  return String(s).replace(
    /[<>&'"]/g,
    (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]
  );
}

// ── llms.txt (llmstxt.org): the SPA serves an empty shell to agents, so the content goes here as text ──
const email = links.email.replace("mailto:", "");
const now = experience[0];
const firstSentence = (s) => s.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? s;
const projectLinks = (p) =>
  [p.pypi && `PyPI: ${p.pypi}`, p.docs && `docs: ${p.docs}`, p.live && `live: ${p.live}`]
    .filter(Boolean)
    .join(", ");
const byDate = (a, b) => new Date(b.fm.date || 0) - new Date(a.fm.date || 0);

const header = `# Sujal Maheshwari

> Full-Stack AI Developer building production-grade LLM systems, training language models from scratch, and shipping agentic infrastructure.

Portfolio of Sujal Maheshwari, a final-year B.Tech CS (AI & DS) student, currently ${now.role} at ${now.company} (${now.location}). The site is a single-page app: fetching its HTML returns an empty shell, so this file and ${SITE}/llms-full.txt carry the content as plain text.

Contact: ${email}. Résumé: ${links.resume}`;

const llms = `${header}

## Site

- [Home](${SITE}/): about, experience (${SITE}/#experience), selected work (${SITE}/#projects), stack (${SITE}/#stack), open source (${SITE}/#opensource), contact (${SITE}/#contact)
- [Writing](${SITE}/writing): index of technical notes and essays
- [RSS](${SITE}/rss.xml): the writing feed

## Case studies

${work.map((w) => `- [${w.fm.title || w.slug}](${SITE}/work/${w.slug}): ${w.fm.summary || ""}`).join("\n")}

## Writing

${[...posts]
  .sort(byDate)
  .map((p) => `- [${p.fm.title || p.slug}](${SITE}/writing/${p.slug}): ${p.fm.summary || ""}`)
  .join("\n")}

## Projects

${projects.map((p) => `- [${p.name}](${p.github}): ${p.category}. ${firstSentence(p.description)}${projectLinks(p) ? ` (${projectLinks(p)})` : ""}`).join("\n")}

## Links

- [GitHub](${links.github})
- [LinkedIn](${links.linkedin})
- [Hugging Face](${links.huggingface})
- [Résumé](${links.resume})
- [Email](${links.email})

## Optional

- [llms-full.txt](${SITE}/llms-full.txt): everything here plus experience, stack, and the full text of every case study and post
`;

// MDX to plain text: drop imports, turn <Pipeline> into an arrow chain, drop any other JSX line.
function mdxToText(body) {
  return body
    .split("\n")
    .filter((l) => !/^import\s/.test(l))
    .map((l) => {
      const pipe = l.match(/<Pipeline steps=\{(\[.*?\])\}(?: caption="(.*?)")?\s*\/>/);
      if (pipe)
        return `Pipeline: ${JSON.parse(pipe[1]).join(" → ")}${pipe[2] ? ` (${pipe[2]})` : ""}`;
      return /^\s*<\/?[A-Z]/.test(l) ? null : l;
    })
    .filter((l) => l !== null)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const llmsFull = `${header}

## Experience

${experience.map((e) => `### ${e.role}, ${e.company} (${e.period})\n${e.location} · ${e.type}\n\n${e.bullets.map((b) => `- ${b}`).join("\n")}`).join("\n\n")}

## Projects

${projects.map((p) => `### ${p.name}\n${p.category}\n\n${p.description}\n\nStack: ${p.tags.join(", ")}\nGitHub: ${p.github}${projectLinks(p) ? `\n${projectLinks(p)}` : ""}`).join("\n\n")}

## Stack

${Object.entries(stack)
  .map(([k, v]) => `- ${k}: ${v.join(", ")}`)
  .join("\n")}

## Also

${extra.map((x) => `- ${x}`).join("\n")}

## Case studies

${work.map((w) => `### ${w.fm.title || w.slug}\n${SITE}/work/${w.slug}\n${[w.fm.role, w.fm.year, w.fm.status].filter(Boolean).join(" · ")}\n\n${w.fm.summary || ""}\n\n${mdxToText(w.body)}`).join("\n\n---\n\n")}

## Writing

${[...posts]
  .sort(byDate)
  .map(
    (p) =>
      `### ${p.fm.title || p.slug}\n${SITE}/writing/${p.slug} · ${p.fm.date || ""}\n\n${mdxToText(p.body)}`
  )
  .join("\n\n---\n\n")}
`;

writeFileSync(resolve(root, "public/sitemap.xml"), sitemap);
writeFileSync(resolve(root, "public/robots.txt"), robots);
writeFileSync(resolve(root, "public/rss.xml"), rss);
writeFileSync(resolve(root, "public/llms.txt"), llms);
writeFileSync(resolve(root, "public/llms-full.txt"), llmsFull);
console.log(`[seo] sitemap (${routes.length} urls), robots, rss, llms.txt, llms-full.txt written`);
