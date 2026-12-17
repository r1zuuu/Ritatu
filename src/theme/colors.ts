export const colors = {
  // Neutral dark: each level up is a step lighter (no shadows, no colour tint).
  background: "#0F1011",
  surface:    "#141516",
  card:       "#191A1B",
  cardHov:    "#26282C",
  elevated:   "#1E1F22",
  surfaceAlt: "#26282C",

  border:    "rgba(255,255,255,0.07)",
  borderMid: "rgba(255,255,255,0.13)",

  // muted is the floor for readable text: at least 4.5:1 on every surface up
  // to surfaceAlt.
  text:     "#F2F3F5",
  muted:    "#8F929A",
  mutedMid: "#B4B7BD",

  // Orange: the only accent, used sparingly
  accent:      "#FF6524",
  accentHover: "#FF7A43",
  accentA:     "rgba(255,101,36,0.10)",
  accentB:     "rgba(255,101,36,0.22)",

  // Macro colors: protein is NOT orange
  protein: "#5BB8F5",
  carbs:   "#E8B840",
  fat:     "#B89CF0",
  green:   "#3BC97A",
  danger:  "#FF4F6B",
  dangerA: "rgba(255,79,107,0.12)",
  greenA:  "rgba(59,201,122,0.12)",

  // "Glass" for the navigation layer only (tab bar, hero cards, sheet edge):
  // a translucent fill with a light edge, no blur. It needs the colour glows
  // that Screen paints behind the content to read as glass.
  glass:       "rgba(255,255,255,0.07)",
  glassBar:    "rgba(24,25,27,0.90)",
  glassBorder: "rgba(255,255,255,0.12)",
  glassEdge:   "rgba(255,255,255,0.22)",

  // Backdrop behind sheets, menus and camera overlays
  scrim: "rgba(0,0,0,0.62)",

  // Aliases. warmBlack is the dark text on accent fills (name kept from the
  // old warm palette).
  paper:     "#F2F3F5",
  warmBlack: "#0F1011",
  kcal:      "#FF6524",
};
