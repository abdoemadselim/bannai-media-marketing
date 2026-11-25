import { createContext, useContext } from 'react'
import { copy as defaultCopy } from './copy.mjs'

const LanguageContext = createContext({ lang: 'ar', available: {} })

export const LanguageProvider = LanguageContext.Provider

export const useCopy = () => {
  const { lang, available, copy = defaultCopy } = useContext(LanguageContext)
  return {
    lang,
    text: copy[lang],
    dir: copy[lang].dir,
    locale: copy[lang].locale,
    hasAudio: (file) => Boolean(available[file]),
  }
}
