// Rules that keep the code on the design tokens in globals.css (see DESIGN.md).

const utilityPrefix =
  "bg|text|border-[xytrblse]|border|ring-offset|ring|inset-shadow|inset-ring|text-shadow|drop-shadow|shadow|fill|stroke|from|to|via|outline|divide|decoration|accent|caret";
const palettes =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|mauve|olive|mist|taupe";

export function buildRules() {
  return [
    {
      id: "off-scale-text",
      re: /(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/g,
    },
    {
      // Display sizes (48px and up) may stay arbitrary.
      // Also catches rem/em values under 3rem and the `length:` hint.
      id: "arbitrary-text-px",
      re: /(?<![\w-])text-\[(?:length:)?(?:(?:[0-9]|[1-3][0-9]|4[0-7])(?:\.\d+)?px|(?:0?\.\d+|[0-2](?:\.\d+)?)(?:rem|em))\]/g,
    },
    {
      id: "arbitrary-radius",
      re: /(?<![\w-])rounded(?:-[a-z]{1,2})?-\[[^\]]+\]/g,
    },
    {
      // Tailwind's own radius sizes and bare `rounded`; ours are tile, card-sm, card.
      // Object keys such as `rounded: [...]` (the cn config) are not classes.
      id: "default-radius",
      re: /(?<![\w-])rounded(?:-(?:[trblse]|tl|tr|bl|br|ss|se|es|ee))?(?:-(?:xs|sm|md|lg|xl|[2-9]xl))?(?![\w-])(?!["']?\s*:)/g,
    },
    {
      // Hex inside Tailwind arbitrary values (`bg-[...]`) and arbitrary
      // properties (`[color:#123]`). JS colour arrays such as ["#ffc3a0"] are
      // not class strings. Pure black/white is allowed only in masks and mixes
      // (see skip below).
      id: "arbitrary-hex",
      re: /(?<=-)\[[^\]\s"']*#[0-9a-f]{3,8}(?![0-9a-z])[^\]]*\]|(?<![\w-])\[[a-z-]+:[^\]\s"']*#[0-9a-f]{3,8}(?![0-9a-z])[^\]]*\]/gi,
      skip(match, before) {
        const hexes = [...match.matchAll(/#([0-9a-f]{3,8})(?![0-9a-z])/gi)].map((m) =>
          m[1].toLowerCase(),
        );
        const pure = hexes.every((h) => ["000", "000000", "fff", "ffffff"].includes(h));
        return pure && (match.includes("color-mix(") || before.endsWith("mask-"));
      },
    },
    {
      // Our tokens never end in a number (`green-ink`, `amber`), Tailwind's do.
      id: "default-palette",
      re: new RegExp(
        `(?<![\\w-])(?:${utilityPrefix})-(?:${palettes})-(?:50|[1-9]00|950)(?![\\w-])`,
        "g",
      ),
    },
    {
      id: "em-dash",
      re: /—/g,
    },
  ];
}

export function isExempt(file) {
  const f = file.replaceAll("\\", "/");
  return (
    f.includes("src/components/ui/") ||
    f.includes("src/app/admin/") ||
    f.includes("src/app/lab/") ||
    f.includes("src/components/finch/") ||
    /(^|\/)admin-[^/]*$/.test(f)
  );
}

export function findViolations(source, file) {
  const rules = buildRules();
  const out = [];
  source.split(/\r?\n/).forEach((line, i) => {
    for (const rule of rules) {
      for (const m of line.matchAll(rule.re)) {
        if (rule.skip?.(m[0], line.slice(0, m.index))) continue;
        out.push({ file, line: i + 1, rule: rule.id, text: m[0] });
      }
    }
  });
  return out;
}
