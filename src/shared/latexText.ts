// Converts Markdown with LaTeX into readable plain Unicode text. Used where KaTeX cannot run,
// such as text drawn into exported PDFs. It aims for readability, not typesetting.

const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾", n: "ⁿ", i: "ⁱ", x: "ˣ", y: "ʸ", a: "ᵃ", b: "ᵇ", c: "ᶜ", d: "ᵈ", e: "ᵉ", k: "ᵏ", m: "ᵐ", r: "ʳ", t: "ᵗ", "*": "*", "′": "′",
};
const SUB: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎", a: "ₐ", e: "ₑ", o: "ₒ", x: "ₓ", h: "ₕ", k: "ₖ", l: "ₗ", m: "ₘ", n: "ₙ", p: "ₚ", s: "ₛ", t: "ₜ", i: "ᵢ", r: "ᵣ", j: "ⱼ",
};

const SYMBOLS: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", Gamma: "Γ", delta: "δ", Delta: "Δ", epsilon: "ε", varepsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", Theta: "Θ",
  iota: "ι", kappa: "κ", lambda: "λ", Lambda: "Λ", mu: "μ", nu: "ν", xi: "ξ", Xi: "Ξ", pi: "π", Pi: "Π", rho: "ρ", sigma: "σ", Sigma: "Σ", tau: "τ",
  upsilon: "υ", phi: "φ", varphi: "φ", Phi: "Φ", chi: "χ", psi: "ψ", Psi: "Ψ", omega: "ω", Omega: "Ω",
  times: "×", div: "÷", pm: "±", mp: "∓", cdot: "·", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈", equiv: "≡", sim: "~",
  infty: "∞", int: "∫", iint: "∬", sum: "Σ", prod: "Π", to: "→", rightarrow: "→", leftarrow: "←", Rightarrow: "⇒", Leftarrow: "⇐", Leftrightarrow: "⇔",
  iff: "⇔", implies: "⇒", in: "∈", notin: "∉", subset: "⊂", subseteq: "⊆", cup: "∪", cap: "∩", emptyset: "∅", varnothing: "∅", partial: "∂", nabla: "∇",
  degree: "°", circ: "°", angle: "∠", perp: "⊥", parallel: "∥", therefore: "∴", because: "∵", ldots: "…", dots: "…", cdots: "⋯", prime: "′",
  lfloor: "⌊", rfloor: "⌋", lceil: "⌈", rceil: "⌉", langle: "⟨", rangle: "⟩", mid: "|", vert: "|", forall: "∀", exists: "∃", neg: "¬", land: "∧", lor: "∨",
  mathbb: "", ell: "ℓ", Re: "Re", Im: "Im", star: "*", ast: "*", checkmark: "✓", quad: "  ", qquad: "    ", ";": " ", ",": " ", ":": " ", "!": "",
  "{": "{", "}": "}", "%": "%", "$": "$", "&": "&", "#": "#", "_": "_", "\\": "\n",
};

const FUNCTIONS = ["sin", "cos", "tan", "sec", "csc", "cosec", "cot", "arcsin", "arccos", "arctan", "sinh", "cosh", "tanh", "arsinh", "arcosh", "artanh", "ln", "log", "exp", "lim", "max", "min", "det", "Var", "E"];

/** Reads a {...} group starting at s[i] === "{"; returns content and index after the group. */
function readGroup(s: string, i: number): [string, number] {
  if (s[i] !== "{") {
    // Single token: a command or one character.
    if (s[i] === "\\") {
      const m = /^\\([a-zA-Z]+|.)/.exec(s.slice(i));
      return m ? [m[0], i + m[0].length] : ["", i + 1];
    }
    return [s[i] ?? "", i + 1];
  }
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "\\") {
      j++;
      continue;
    }
    if (s[j] === "{") depth++;
    else if (s[j] === "}") {
      depth--;
      if (depth === 0) return [s.slice(i + 1, j), j + 1];
    }
  }
  return [s.slice(i + 1), s.length];
}

const simple = (t: string) => /^[A-Za-z0-9.]+$|^[^\s+\-*/=]$/.test(t);
const wrap = (t: string) => (simple(t) ? t : `(${t})`);

function script(content: string, map: Record<string, string>, marker: string): string {
  const chars = [...content];
  if (chars.length && chars.every((c) => map[c])) return chars.map((c) => map[c]).join("");
  return `${marker}${wrap(content)}`;
}

export function convertMath(src: string): string {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      const m = /^\\([a-zA-Z]+|.)/.exec(src.slice(i));
      if (!m) {
        i++;
        continue;
      }
      const name = m[1];
      i += m[0].length;
      if (name === "frac" || name === "dfrac" || name === "tfrac" || name === "cfrac") {
        const [a, j] = readGroup(src, skipSpace(src, i));
        const [b, k] = readGroup(src, skipSpace(src, j));
        out += `${wrap(convertMath(a))}/${wrap(convertMath(b))}`;
        i = k;
      } else if (name === "sqrt") {
        let index = "";
        if (src[i] === "[") {
          const close = src.indexOf("]", i);
          index = src.slice(i + 1, close);
          i = close + 1;
        }
        const [a, j] = readGroup(src, skipSpace(src, i));
        out += `${index ? script(index, SUP, "") : ""}√${wrap(convertMath(a))}`;
        i = j;
      } else if (name === "binom") {
        const [a, j] = readGroup(src, skipSpace(src, i));
        const [b, k] = readGroup(src, skipSpace(src, j));
        out += `C(${convertMath(a)}, ${convertMath(b)})`;
        i = k;
      } else if (["text", "mathrm", "textbf", "mathbf", "boldsymbol", "operatorname", "textit", "mathit", "mathsf", "mathcal", "mbox", "displaystyle"].includes(name)) {
        if (name === "displaystyle") continue;
        const [a, j] = readGroup(src, skipSpace(src, i));
        out += name === "text" || name === "mbox" ? a : convertMath(a);
        i = j;
      } else if (name === "mathbb") {
        const [a, j] = readGroup(src, skipSpace(src, i));
        out += ({ R: "ℝ", N: "ℕ", Z: "ℤ", Q: "ℚ", C: "ℂ" } as Record<string, string>)[a] ?? a;
        i = j;
      } else if (name === "bar" || name === "overline" || name === "hat" || name === "vec" || name === "dot" || name === "tilde" || name === "underline") {
        const [a, j] = readGroup(src, skipSpace(src, i));
        const mark = { bar: "\u0304", overline: "\u0304", hat: "\u0302", vec: "\u20D7", dot: "\u0307", tilde: "\u0303", underline: "\u0332" }[name];
        const inner = convertMath(a);
        out += [...inner].length === 1 ? inner + mark : `${name === "vec" ? "vector " : name === "hat" ? "" : "mean of "}${wrap(inner)}`;
        i = j;
      } else if (name === "left" || name === "right" || name === "big" || name === "Big" || name === "bigg" || name === "Bigg" || name === "limits" || name === "nolimits") {
        if (src[i] === "." ) i++;
      } else if (name === "begin" || name === "end") {
        const [env, j] = readGroup(src, i);
        i = j;
        if (name === "begin") {
          const endTag = `\\end{${env}}`;
          const close = src.indexOf(endTag, i);
          const body = close >= 0 ? src.slice(i, close) : src.slice(i);
          i = close >= 0 ? close + endTag.length : src.length;
          const rows = body.split(/\\\\/).map((r) => r.split("&").map((c) => convertMath(c).trim()).join(" "));
          out += env.includes("matrix") ? `[${rows.join("; ")}]` : env === "cases" ? `{ ${rows.join("; ")} }` : rows.join("\n");
        }
      } else if (FUNCTIONS.includes(name)) {
        out += name + (/[a-zA-Z0-9(\\]/.test(src[i] ?? "") ? " " : "");
      } else if (name in SYMBOLS) {
        out += SYMBOLS[name];
      } else {
        out += name;
      }
    } else if (ch === "^" || ch === "_") {
      const [g, j] = readGroup(src, skipSpace(src, i + 1));
      const inner = convertMath(g);
      if (ch === "^" && (g === "\\circ" || inner === "°")) out += "°";
      else out += script(inner, ch === "^" ? SUP : SUB, ch);
      i = j;
    } else if (ch === "{" || ch === "}") {
      i++;
    } else if (ch === "~") {
      out += " ";
      i++;
    } else {
      out += ch;
      i++;
    }
  }
  return out.replace(/[ \t]{2,}/g, " ");
}

function skipSpace(s: string, i: number) {
  while (s[i] === " ") i++;
  return i;
}

/** Markdown + LaTeX to plain text lines. */
export function markdownToPlainText(md: string): string {
  let text = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, m: string) => `\n${convertMath(m).trim()}\n`);
  text = text.replace(/\\\[([\s\S]+?)\\\]/g, (_, m: string) => `\n${convertMath(m).trim()}\n`);
  text = text.replace(/\$([^$\n]+?)\$/g, (_, m: string) => convertMath(m));
  text = text.replace(/\\\((.+?)\\\)/g, (_, m: string) => convertMath(m));
  return text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
