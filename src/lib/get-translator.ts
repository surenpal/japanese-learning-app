import { cache } from "react";
import { getLocale } from "./get-locale";
import { translator, type Messages } from "./translate";

const LOADERS: Record<string, () => Promise<{ default: Messages }>> = {
  ne: () => import("../../messages/ne.json"),
  vi: () => import("../../messages/vi.json"),
  my: () => import("../../messages/my.json"),
  id: () => import("../../messages/id.json"),
  ko: () => import("../../messages/ko.json"),
  tl: () => import("../../messages/tl.json"),
  zh: () => import("../../messages/zh.json"),
};

/** The lesson texts in the language this learner picked. English needs no file. */
export const getTranslator = cache(async () => {
  const locale = await getLocale();
  const messages = LOADERS[locale] ? (await LOADERS[locale]()).default : null;
  return translator(locale, messages);
});
