// Themes of the Unit 3 prose texts of English Literature. Small, because the page loads it with the
// subject's settings.

export const PROSE_THEMES: Record<string, string[]> = {
  "Growing Up": ["CP", "GE", "MK"],
  "Colonisation and After": ["HD", "LL", "PI"],
  "Science and Society": ["FR", "HT", "NL"],
  "Women and Society": ["BE", "MD", "WH"],
};

export const proseThemeOf = (code: string) => Object.keys(PROSE_THEMES).find((t) => PROSE_THEMES[t].includes(code));
