// Pewarnaan kode sederhana untuk contoh: komentar, teks, kata kunci, dan angka. Tidak memakai DOM.
import { esc } from "./tabel.js";

const SQL = "select|from|where|as|and|or|not|in|is|null|between|like|ilike|case|when|then|else|end|join|inner|left|right|full|outer|cross|on|using|group|by|having|order|asc|desc|nulls|first|last|limit|offset|fetch|union|all|intersect|except|exists|any|with|recursive|over|partition|rows|range|unbounded|preceding|following|current|row|filter|distinct|insert|into|values|update|set|delete|truncate|merge|matched|returning|conflict|do|nothing|create|alter|drop|add|column|table|schema|view|materialized|refresh|index|unique|primary|foreign|key|references|check|constraint|default|if|replace|explain|analyze|interval|date|timestamp|true|false|grant|revoke|to|role|policy|enable|level|security|for|comment|generated|always|identity|begin|commit|rollback|lateral|window|temp|temporary|concurrently|include|go|top|exec|execute";
const PY = "if|elif|else|for|while|break|continue|def|return|class|try|except|finally|raise|with|lambda|in|not|and|or|is|None|True|False|yield|assert|pass|del|global|import|from|as|async|await";

const KQL = "where|extend|project|project-away|project-rename|project-reorder|summarize|by|take|limit|top|order|sort|asc|desc|nulls|first|last|distinct|count|join|kind|on|lookup|union|let|render|parse|parse_json|mv-expand|make-series|default|from|to|step|evaluate|invoke|materialize|datatable|print|search|find|range|serialize|partition|scan|with|has|has_any|has_all|contains|startswith|endswith|matches|regex|in|between|and|or|not|true|false|null|innerunique|inner|leftouter|leftanti|leftsemi|rightouter|fullouter|bin|ago|now|datetime|timespan|dynamic|string|int|long|real|decimal|bool|guid";

const RULES = {
  sql: new RegExp(`(--[^\\n]*|/\\*[\\s\\S]*?\\*/)|('(?:[^']|'')*')|\\b(${SQL})\\b|(\\b\\d+(?:\\.\\d+)?\\b)`, "gi"),
  py: new RegExp(`(#[^\\n]*)|((?:\\b[rbfuRBFU]{1,2})?(?:"""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'))|\\b(${PY})\\b|(\\b\\d+(?:\\.\\d+)?\\b)`, "g"),
  kql: new RegExp(`(//[^\\n]*)|(@?"(?:[^"\\\\\\n]|\\\\.)*"|@?'(?:[^'\\\\\\n]|\\\\.)*')|(?<![\\w-])(${KQL})(?![\\w-])|(\\b\\d+(?:\\.\\d+)?(?:ms|[smhd])?\\b)`, "g"),
  sh: /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'[^'\n]*')|(^[\w./-]+)|($^)/gm,
};
const CLS = ["c", "s", "k", "n"]; // komentar, teks, kata kunci, angka

/** Kode menjadi HTML berwarna. lang: "sql", "py", "kql", "sh", atau lainnya (tanpa warna). */
export function highlight(code, lang) {
  const re = RULES[lang];
  if (!re) return esc(code);
  let out = "", at = 0;
  for (const m of String(code).matchAll(re)) {
    const g = [m[1], m[2], m[3], m[4]].findIndex(x => x !== undefined);
    if (g < 0) continue;
    out += esc(code.slice(at, m.index)) + `<span class="h${CLS[g]}">${esc(m[0])}</span>`;
    at = m.index + m[0].length;
  }
  return out + esc(code.slice(at));
}

const buka = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
/** Mewarnai kode yang ditulis langsung di teks bab: <pre class="sql"><code>…</code></pre>. Kode yang sudah berisi tag dibiarkan. */
export const sorotTeks = (html) => html.replace(/<pre class="(sql|py|kql|sh)"><code>([\s\S]*?)<\/code><\/pre>/g, (utuh, lang, kode) => /<\/?[a-z]/i.test(kode) ? utuh : `<pre class="${lang}"><code>${highlight(buka(kode), lang)}</code></pre>`);
