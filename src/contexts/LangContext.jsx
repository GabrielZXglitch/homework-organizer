import { createContext, useContext, useState } from 'react'
import { translations, getLang, setLang } from '../lib/i18n'

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(getLang)

  function changeLang(l) {
    setLang(l)
    setLangState(l)
  }

  const t = translations[lang] || translations.pt

  return (
    <LangContext.Provider value={{ lang, setLang: changeLang, t }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
