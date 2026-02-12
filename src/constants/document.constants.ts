export const DOCUMENT_ROUTES: Record<string, string> = {
  terms: "/terms",
  "privacy-policy": "/privacy-policy",
  policy: "/privacy-policy",
  faq: "/faq",
  "help-centre": "/helpcentre",
  helpcentre: "/helpcentre",
};

export const DOCUMENT_COLORS: Record<
  string,
  { bg: string; border: string; text: string; badge: string }
> = {
  terms: {
    bg: "from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20",
    border: "border-blue-200 dark:border-blue-800",
    text: "text-blue-700 dark:text-blue-300",
    badge: "bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300",
  },
  faq: {
    bg: "from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20",
    border: "border-green-200 dark:border-green-800",
    text: "text-green-700 dark:text-green-300",
    badge:
      "bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300",
  },
  policy: {
    bg: "from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20",
    border: "border-purple-200 dark:border-purple-800",
    text: "text-purple-700 dark:text-purple-300",
    badge:
      "bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300",
  },
  guide: {
    bg: "from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20",
    border: "border-amber-200 dark:border-amber-800",
    text: "text-amber-700 dark:text-amber-300",
    badge:
      "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300",
  },
};

export const DEFAULT_DOCUMENT_COLORS = {
  bg: "from-slate-50 to-gray-50 dark:from-slate-900/20 dark:to-gray-900/20",
  border: "border-slate-200 dark:border-slate-700",
  text: "text-slate-700 dark:text-slate-300",
  badge: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
};

export default {
  DOCUMENT_ROUTES,
  DOCUMENT_COLORS,
  DEFAULT_DOCUMENT_COLORS,
};
