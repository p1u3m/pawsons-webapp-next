// Rules that keep the code on the design tokens in globals.css (see DESIGN.md).

const utilityPrefix =
  "bg|text|border|ring|shadow|fill|stroke|from|to|via|outline|divide|decoration|accent|caret";
const palettes =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

export function buildRules() {
  return [
    {
      id: "off-scale-text",
      re: /(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/g,
    },
    {
      // Display sizes (48px and up) may stay arbitrary.
      id: "arbitrary-text-px",
      re: /(?<![\w-])text-\[(?:[0-9]|[1-3][0-9]|4[0-7])(?:\.\d+)?px\]/g,
    },
    {
      id: "arbitrary-radius",
      re: /(?<![\w-])rounded(?:-[a-z]{1,2})?-\[[^\]]+\]/g,
    },
    {
      // Only Tailwind arbitrary values (`bg-[...]`, `mask-[...]`). Pure #000 and
      // #fff in masks and colour mixes are fine, and JS colour arrays such as
      // ["#ffc3a0"] are not class strings.
      id: "arbitrary-hex",
      re: /(?<=-)\[[^\]\s]*#(?!(?:000|fff)(?![0-9a-zA-Z]))[0-9a-fA-F]{3,8}(?![0-9a-zA-Z])[^\]]*\]/g,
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
    /(^|\/)admin-[^/]*$/.test(f)
  );
}

export function findViolations(source, file) {
  const rules = buildRules();
  const out = [];
  source.split(/\r?\n/).forEach((line, i) => {
    for (const rule of rules) {
      for (const m of line.matchAll(rule.re)) {
        out.push({ file, line: i + 1, rule: rule.id, text: m[0] });
      }
    }
  });
  return out;
}
