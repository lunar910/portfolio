import { jsPDF } from 'jspdf'
import { qrMatrix } from './components/QR'

// CV PDF généré à partir du contenu du site (toujours à jour), dans la langue affichée.
const RED = [230, 24, 30]
const INK = [17, 17, 17]
const GREY = [96, 96, 96]

// Polices PDF standard : on remplace les caractères hors Latin-1
const clean = (s) => String(s ?? '')
  .replace(/[→⇒]/g, '->').replace(/[★◆•·]/g, '·').replace(/[’‘]/g, "'").replace(/[“”«»]/g, '"')
  .replace(/[—–]/g, '-').replace(/…/g, '...').replace(/œ/g, 'oe').replace(/Œ/g, 'OE').replace(/ | /g, ' ')
  .replace(/[^\x20-\xFF·]/g, '')

export async function buildCvPdf({ c, t, lang, url }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const col = lang === 'en' ? ':' : ' :'
  const W = 210, H = 297, M = 14, CW = W - 2 * M
  let y = 0

  const footer = () => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...GREY)
    const d = new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR')
    doc.text(clean(t('CV généré automatiquement depuis le portfolio — {d}', { d })), M, H - 8)
    doc.text(String(doc.getNumberOfPages()), W - M, H - 8, { align: 'right' })
  }
  const need = (h) => { if (y + h > H - 16) { footer(); doc.addPage(); y = 16 } }
  const heading = (label) => {
    need(14)
    y += 4
    doc.setFillColor(...RED); doc.rect(M, y - 4, 3, 5.5, 'F')
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(...INK)
    doc.text(clean(label.toUpperCase()), M + 5, y)
    doc.setDrawColor(...RED); doc.setLineWidth(0.4); doc.line(M + 5 + doc.getTextWidth(clean(label.toUpperCase())) + 3, y - 1.2, W - M, y - 1.2)
    y += 5
  }
  const para = (text, { size = 9.5, bold = false, color = INK, indent = 0, gap = 1.2 } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(...color)
    const lines = doc.splitTextToSize(clean(text), CW - indent)
    const lh = size * 0.42
    need(lines.length * lh + gap)
    doc.text(lines, M + indent, y)
    y += lines.length * lh + gap
  }
  const row = (left, text, { leftW = 30 } = {}) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5)
    const lines = doc.splitTextToSize(clean(text), CW - leftW)
    const lh = 9.5 * 0.42
    need(lines.length * lh + 1.5)
    doc.setFont('helvetica', 'bold'); doc.setTextColor(...RED); doc.text(clean(left), M, y)
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...INK); doc.text(lines, M + leftW, y)
    y += lines.length * lh + 1.5
  }

  // En-tête rouge
  const P = c.PROFILE
  doc.setFillColor(...RED); doc.rect(0, 0, W, 44, 'F')
  doc.setFillColor(...INK); doc.rect(0, 44, W, 2.2, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold'); doc.setFontSize(26); doc.text(clean(P.name), M, 18)
  doc.setFontSize(12); doc.text(clean(`${P.title} — ${P.subtitle}`), M, 26)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5)
  doc.text(clean(P.status), M, 32.5)
  doc.text(clean(`${P.location} · ${P.availability}`), M, 37.5)
  if (url) {
    const s = 30, x0 = W - M - s, y0 = 7
    const m = qrMatrix(url)
    const u = s / (m.n + 4)
    doc.setFillColor(255, 255, 255); doc.rect(x0, y0, s, s, 'F')
    doc.setFillColor(...INK)
    for (let r = 0; r < m.n; r++) for (let k = 0; k < m.n; k++) if (m.dark(r, k)) doc.rect(x0 + (k + 2) * u, y0 + (r + 2) * u, u + 0.02, u + 0.02, 'F')
    doc.setTextColor(255, 255, 255); doc.setFontSize(6.5)
    doc.text(clean(t('Portfolio en ligne')), x0 + s / 2, y0 + s + 3.2, { align: 'center' })
    doc.link(x0, y0, s, s, { url })
  }
  y = 56

  // Liens
  const links = c.LINKS.filter((l) => !l.action && l.url)
  doc.setFontSize(8.5)
  let lx = M
  links.forEach((l) => {
    const txt = clean(`${l.name}${col} ${l.value}`)
    doc.setFont('helvetica', 'bold'); doc.setTextColor(...(l.url ? RED : GREY))
    const w = doc.getTextWidth(txt) + 6
    if (lx + w > W - M) { lx = M; y += 4.5 }
    if (l.url) doc.textWithLink(txt, lx, y, { url: l.url }); else doc.text(txt, lx, y)
    lx += w
  })
  y += 6

  heading(t('Profil'))
  para(P.bio, { size: 10 })

  heading(t('Compétences'))
  Object.keys(c.ELEMENTS).forEach((el) => {
    const list = c.SKILLS.filter((s) => s.el === el)
    if (list.length) row(c.ELEMENTS[el].label, list.map((s) => s.name).join(' · '))
  })

  heading(t('Parcours'))
  c.TIMELINE.forEach((e) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5)
    row(e.when, `${e.label} — ${e.note}`)
  })

  heading(t('Projets'))
  c.QUESTS.forEach((q) => {
    need(14)
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...INK)
    doc.text(clean(q.name), M, y)
    const nameW = doc.getTextWidth(clean(q.name))
    const meta = clean(`${q.client} · ${q.date} · ${q.status === 'CLEARED' ? t('terminé') : t('en cours')}`)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...GREY)
    if (M + nameW + 3 + doc.getTextWidth(meta) > W - M) { y += 4; doc.text(meta, M, y) } else doc.text(meta, M + nameW + 3, y)
    y += 4.4
    para(`${q.summary} ${t('Rôle')}${col} ${q.role}.`, { size: 9.3, gap: 0.6 })
    para(`${t('Résultats')}${col} ${q.results.join(' · ')}`, { size: 9, color: GREY, gap: 0.6 })
    para(q.stack.join(', '), { size: 8.5, color: RED, gap: 2.2 })
  })

  heading(t('Outils'))
  c.EQUIP.forEach((cat) => row(cat.cat, cat.items.map((x) => x.name).join(' · ')))

  heading(t('Langues & loisirs'))
  para(P.languages.map((l) => `${l.name} (${l.level})`).join(' · '))
  para(P.interests.map((i) => i.name).join(' · '), { color: GREY })

  footer()
  return doc.output('blob')
}
