import { createCn } from "cn/config";

// Teach the class merger the site's own tokens (see @theme in globals.css),
// so a size such as `text-body-sm` is a font size and never mistaken for a
// colour that overrides `text-ink`.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: ["caption", "body-sm", "body", "lead", "title", "heading"],
        },
      ],
      rounded: [{ rounded: ["tile", "card-sm", "card"] }],
      "rounded-t": [{ "rounded-t": ["tile", "card-sm", "card"] }],
      "rounded-l": [{ "rounded-l": ["tile", "card-sm", "card"] }],
    },
  },
});
