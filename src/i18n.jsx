import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as fr from './data'
import * as en from './data.en'
import EN from './i18n.en'

// Langue du site : contenu (data.js / data.en.js) + textes d'interface (clé = texte français).
const Ctx = createContext(null)
const pick = () => {
  try { const s = localStorage.getItem('km-lang'); if (s === 'fr' || s === 'en') return s } catch { /* rien */ }
  return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en'
}
const fill = (str, vars) => (vars ? str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`)) : str)

export function LangProvider({ children }) {
  const [lang, setLangRaw] = useState(pick)
  const setLang = useCallback((l) => { setLangRaw(l); try { localStorage.setItem('km-lang', l) } catch { /* rien */ } }, [])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const value = useMemo(() => {
    const t = (frText, vars) => fill(lang === 'en' ? (EN[frText] ?? frText) : frText, vars)
    return { lang, setLang, c: lang === 'en' ? en : fr, t, col: lang === 'en' ? ':' : '\u00a0:' }
  }, [lang, setLang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)
