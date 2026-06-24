/*
 * @copyright   Copyright (C) 2022 AesirX. All rights reserved.
 * @license     GNU General Public License version 3, see LICENSE.
 */

import { Storage } from '../../Utils/Storage';

const PIM_CONTENT_LANGUAGE_KEY = 'pim_content_language';

const getContentLanguage = (): string => {
  try {
    const v = Storage.getItem(PIM_CONTENT_LANGUAGE_KEY);
    return typeof v === 'string' ? v : '*';
  } catch {
    return '';
  }
};

/** Persist the content language. Empty string clears it (= all languages). */
const setContentLanguageStorage = (code: string): void => {
  try {
    Storage.setItem(PIM_CONTENT_LANGUAGE_KEY, code ?? '');
  } catch {
    /* storage unavailable — ignore */
  }
};

const contentLanguageParam = (): { lang?: string } => {
  const lang = getContentLanguage();
  return lang ? { lang } : {};
};

/**
 * Read the `lang` query param from the current URL (e.g. `?lang=vi`). Returns
 * '' when running without a browser URL or when the param is absent.
 */
const getUrlLanguage = (): string => {
  try {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('lang') ?? '';
  } catch {
    return '';
  }
};

/**
 * `lang` fragment for DETAIL requests (edit forms). The URL `?lang=` wins over
 * the stored selection so a deep link like `/categories/edit/1?lang=vi` always
 * loads that language regardless of the active switcher. Falls back to the
 * stored content language when the URL carries no `lang`.
 */
const contentLanguageDetailParam = (): { lang?: string } => {
  const lang = getUrlLanguage() || getContentLanguage();
  return lang ? { lang } : {};
};

export {
  PIM_CONTENT_LANGUAGE_KEY,
  getContentLanguage,
  setContentLanguageStorage,
  contentLanguageParam,
  getUrlLanguage,
  contentLanguageDetailParam,
};
