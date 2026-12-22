export type Locale = {
  code: string;
  /** The language's own name, so people find it without reading English. */
  label: string;
  english: string;
  flag: string;
};

/** Only languages that have translations in `messages`. */
export const LOCALES: Locale[] = [
  { code: "en", label: "English", english: "English", flag: "🇬🇧" },
  { code: "ne", label: "नेपाली", english: "Nepali", flag: "🇳🇵" },
  { code: "vi", label: "Tiếng Việt", english: "Vietnamese", flag: "🇻🇳" },
  { code: "my", label: "မြန်မာ", english: "Burmese", flag: "🇲🇲" },
  { code: "id", label: "Bahasa Indonesia", english: "Indonesian", flag: "🇮🇩" },
  { code: "ko", label: "한국어", english: "Korean", flag: "🇰🇷" },
  { code: "tl", label: "Filipino", english: "Filipino", flag: "🇵🇭" },
  { code: "zh", label: "简体中文", english: "Chinese (Simplified)", flag: "🇨🇳" },
];

export const DEFAULT_LOCALE = "en";
export const LOCALE_COOKIE = "app-locale";
export const LOCALE_CODES = LOCALES.map((l) => l.code);
