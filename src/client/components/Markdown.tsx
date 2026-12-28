import { memo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { clsx } from "clsx";

// Markdown with LaTeX. Accepts $...$, $$...$$, \( \) and \[ \] (the model sometimes uses the
// bracket forms), converting the bracket forms to dollar forms first. A line that is only $$...$$
// is a display formula, which the parser recognises when the dollars are on their own lines.
function normaliseMath(src: string): string {
  return src
    .replace(/\\\[([\s\S]+?)\\\]/g, (_m, inner: string) => `\n$$${inner}$$\n`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_m, inner: string) => `$${inner}$`)
    .replace(/^([ \t]*)\$\$([^$\n]+)\$\$[ \t]*$/gm, (_m, pad: string, inner: string) => `${pad}$$\n${pad}${inner}\n${pad}$$`);
}

// react-markdown uses any key present in `components`, even one set to undefined, so the inline
// paragraph override is only added where it applies.
const BLOCK_COMPONENTS: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  ),
};
const INLINE_COMPONENTS: Components = { ...BLOCK_COMPONENTS, p: ({ children }) => <span>{children}</span> };

export const Markdown = memo(function Markdown({ children, className, inline }: { children: string | null | undefined; className?: string; inline?: boolean }) {
  if (!children) return null;
  const content = (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: true }]]}
      rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: "ignore", output: "html" }]]}
      components={inline ? INLINE_COMPONENTS : BLOCK_COMPONENTS}
    >
      {normaliseMath(children)}
    </ReactMarkdown>
  );
  if (inline) return <span className={clsx("prose-ial", className)}>{content}</span>;
  return <div className={clsx("prose-ial", className)}>{content}</div>;
});
