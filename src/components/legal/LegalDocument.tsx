import { readFile } from "node:fs/promises";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";

// react-markdown has no GFM plugin installed, so pipe tables are split out of the
// source and rendered here; everything else goes through ReactMarkdown.
type Block = { type: "md"; text: string } | { type: "table"; rows: string[][] };

function splitCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());
}

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let md: string[] = [];
  let table: string[] = [];

  const flushMd = () => {
    if (md.length) blocks.push({ type: "md", text: md.join("\n") });
    md = [];
  };
  const flushTable = () => {
    if (table.length) {
      const rows = table
        .filter((l) => !/^\|?\s*:?-{3,}/.test(l.trim()))
        .map(splitCells);
      blocks.push({ type: "table", rows });
    }
    table = [];
  };

  for (const line of source.split(/\r?\n/)) {
    if (line.trim().startsWith("|")) {
      flushMd();
      table.push(line);
    } else {
      flushTable();
      md.push(line);
    }
  }
  flushTable();
  flushMd();
  return blocks;
}

const components: Components = {
  h1: ({ children }) => (
    <h1
      className="font-display font-bold text-ink leading-[1.1] mb-6"
      style={{ fontSize: "clamp(2rem, 4.5vw, 3rem)" }}
    >
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="font-display font-semibold text-ink text-2xl mt-12 mb-4 pt-8 border-t border-bone">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-display font-semibold text-ink text-lg mt-8 mb-3">{children}</h3>
  ),
  p: ({ children }) => <p className="text-base text-taupe leading-relaxed mb-4">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
  ul: ({ children }) => (
    <ul className="list-disc pl-6 mb-4 space-y-1.5 text-base text-taupe leading-relaxed marker:text-ochre-deep">
      {children}
    </ul>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      className="text-ochre-deep underline underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ochre-deep rounded-sm"
    >
      {children}
    </a>
  ),
};

function Table({ rows }: { rows: string[][] }) {
  const [head, ...body] = rows;
  return (
    <div className="overflow-x-auto mb-6 rounded border border-bone">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface">
          <tr>
            {head.map((cell, i) => (
              <th key={i} scope="col" className="px-4 py-3 font-semibold text-ink">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, r) => (
            <tr key={r} className="border-t border-bone">
              {row.map((cell, c) => (
                <td key={c} className="px-4 py-3 text-taupe align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function LegalDocument({ file }: { file: string }) {
  const source = await readFile(path.join(process.cwd(), "content", file), "utf8");
  const blocks = parseBlocks(source);

  return (
    <section className="bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-3xl px-6 lg:px-8">
        {blocks.map((block, i) =>
          block.type === "table" ? (
            <Table key={i} rows={block.rows} />
          ) : (
            <ReactMarkdown key={i} components={components}>
              {block.text}
            </ReactMarkdown>
          ),
        )}
      </div>
    </section>
  );
}
