import type { ThemeRegistration } from "shiki";

type SyntaxPalette = {
  keyword: string;
  control: string;
  string: string;
  number: string;
  constant: string;
  regex: string;
  escape: string;
  type: string;
  function: string;
  builtin: string;
  operator: string;
  property: string;
  comment: string;
  punctuation: string;
};

const dark: SyntaxPalette = {
  keyword: "#ff7a59",
  control: "#c49bff",
  string: "#8ce99a",
  number: "#fbbf24",
  constant: "#fb923c",
  regex: "#fda4af",
  escape: "#38bdf8",
  type: "#2dd4bf",
  function: "#60a5fa",
  builtin: "#38bdf8",
  operator: "#22d3ee",
  property: "#a5b4fc",
  comment: "#767d89",
  punctuation: "#8b949e",
};

const light: SyntaxPalette = {
  keyword: "#d9381e",
  control: "#7c3aed",
  string: "#15803d",
  number: "#b45309",
  constant: "#c2410c",
  regex: "#be185d",
  escape: "#0284c7",
  type: "#0d9488",
  function: "#1d4ed8",
  builtin: "#0369a1",
  operator: "#0e7490",
  property: "#4338ca",
  comment: "#686870",
  punctuation: "#52525b",
};

const scopes = (palette: SyntaxPalette) =>
  [
    [["keyword", "storage", "storage.type", "storage.modifier"], palette.keyword],
    [["keyword.control", "keyword.control.flow"], palette.control],
    [["string", "string.quoted", "markup.inserted"], palette.string],
    [["constant.numeric", "constant.numeric.integer", "constant.numeric.float"], palette.number],
    [["constant", "constant.language", "variable.other.constant"], palette.constant],
    [["string.regexp"], palette.regex],
    [["constant.character.escape"], palette.escape],
    [["entity.name.type", "entity.name.class", "support.type", "support.class"], palette.type],
    [["entity.name.function", "support.function", "meta.function-call"], palette.function],
    [["support.constant", "support.variable", "variable.language"], palette.builtin],
    [["keyword.operator", "punctuation.separator.key-value"], palette.operator],
    [["variable.other.property", "variable.other.object.property", "support.type.property-name", "meta.object-literal.key", "entity.name.tag", "entity.other.attribute-name"], palette.property],
    [["comment", "punctuation.definition.comment"], palette.comment],
    [["punctuation", "meta.brace"], palette.punctuation],
  ] as const;

const makeTheme = (
  name: string,
  type: "dark" | "light",
  palette: SyntaxPalette,
  foreground: string,
): ThemeRegistration => ({
  name,
  type,
  colors: { "editor.foreground": foreground, "editor.background": "#00000000" },
  fg: foreground,
  bg: "#00000000",
  tokenColors: [
    { settings: { foreground } },
    ...scopes(palette).map(([scope, color]) => ({
      scope: [...scope],
      settings: { foreground: color },
    })),
  ],
});

export const nayaDark = makeTheme("naya-dark", "dark", dark, "#fafafa");
export const nayaLight = makeTheme("naya-light", "light", light, "#141416");
