// Pen presets shared by the workspace toolbar and the settings page. Widths are in PDF points
// (1/72 inch) at medium pressure: 0.9 draws a line about 0.6 mm wide, like a fine ballpoint.

export const INK_COLORS = [
  { value: "#1e293b", label: "Black" },
  { value: "#1d4ed8", label: "Blue" },
  { value: "#b91c1c", label: "Red" },
  { value: "#047857", label: "Green" },
  { value: "#7c3aed", label: "Purple" },
] as const;

export const HIGHLIGHTER_COLORS = [
  { value: "#facc15", label: "Yellow" },
  { value: "#4ade80", label: "Green" },
  { value: "#f472b6", label: "Pink" },
  { value: "#60a5fa", label: "Blue" },
] as const;

export const PEN_WIDTHS = [
  { value: 0.6, label: "Fine" },
  { value: 0.9, label: "Medium" },
  { value: 1.4, label: "Thick" },
] as const;

export const DEFAULT_INK_COLOR = INK_COLORS[0].value;
export const DEFAULT_PEN_WIDTH = 0.9;
export const HIGHLIGHTER_WIDTH = 3;
