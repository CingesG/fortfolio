/**
 * Scroll/section progress thresholds. Single source of truth for when
 * each section appears and for contact camera transition.
 */
export const CONTACT_START = 0.82;
export const CONTACT_FADE_SPAN = 0.18;

/** Progress range for "contact" phase (useSectionPhase) */
export const isContactPhase = (p) => p >= CONTACT_START;

export const SECTION_OPACITY_BANDS = Object.freeze({
  skills: { low: 0.34, high: 0.62 },
  projects: { low: 0.58, high: 0.78 },
  about: { low: 0.74, high: 0.94 },
});

/** Code panel appears after Home has faded and Skills is clearly visible (not at same time) */
export const CODE_PANEL_VISIBLE_START = 0.4;
export const CODE_PANEL_VISIBLE_END = 0.5;

/** Menu click: progress targets so the correct section panel is visible (inside each band, about < CONTACT_START) */
export const MENU_SECTION_TARGETS = Object.freeze({
  home: 0,
  skills: 0.48,
  projects: 0.68,
  about: 0.78,
  contact: 1,
});
