export const TOAST_TYPES = {
  SUCCESS: "success",
  ERROR: "error",
  INFO: "info",
  WARNING: "warning",
} as const;

export const DIALOG_TYPES = {
  DANGER: "danger",
  WARNING: "warning",
  INFO: "info",
  INPUT: "input",
} as const;

export const ANIMATIONS = {
  FADE_IN: "animate-fade-in",
  SLIDE_IN: "animate-slide-in",
  SHAKE: "shake",
  WIGGLE: "wiggle-animation",
} as const;

export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  "2XL": 1536,
} as const;

export default {
  TOAST_TYPES,
  DIALOG_TYPES,
  ANIMATIONS,
  BREAKPOINTS,
};
