const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

// month name map
const MONTHS = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12
}

function tryRegexMonthDay(text) {
  if (!text) return null
  const s = String(text).toLowerCase()

  // mm/dd or mm-dd
  let m = s.match(/\b(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?\b/)
  if (m) {
    let month = Number(m[1])
    let day = Number(m[2])
    let year = m[3] ? Number(m[3]) : new Date().getFullYear()
    if (year < 100) year += 2000
    return new Date(year, month - 1, day).toISOString()
  }

  // Month name like 'Nov. 17' or 'November 17th' or 'Nov 17-19'
  m = s.match(/\b([a-z]{3,9})\.?,?\s*(\d{1,2})(?:st|nd|rd|th)?(?:\s*[\-–—]\s*(\d{1,2}))?(?:,?\s*(\d{4}))?\b/)
  if (m) {
    const monRaw = m[1].replace('.', '')
    const monKey = monRaw.slice(0,3)
    const month = MONTHS[monKey]
    const day = Number(m[2])
    const year = m[4] ? Number(m[4]) : new Date().getFullYear()
    if (month) return new Date(year, month - 1, day).toISOString()
  }

  // phrases like 'Due: Oct 27th' -> grab the first month/day group
  m = s.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s*\d{1,2}/)
  if (m) {
    const mm = m[0].match(/([a-z]+)\s*(\d{1,2})/)
    if (mm) {
      const month = MONTHS[mm[1].slice(0,3)]
      const day = Number(mm[2])
      const year = new Date().getFullYear()
      if (month) return new Date(year, month - 1, day).toISOString()
    }
  }

  return null
}

// Aggressive: return first plausible candidate found inside long text
function scanForDateCandidates(text) {
  if (!text) return null
  const s = String(text)
  // collect month-name matches and mm/dd matches
  const candidates = []
  const mmdd = s.match(/\b\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?\b/g)
  if (mmdd) candidates.push(...mmdd)
  const monthNames = s.match(/\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)[\.,\s]*\d{1,2}(?:st|nd|rd|th)?(?:[\-–—]\d{1,2})?(?:,?\s*\d{4})?/gi)
  if (monthNames) candidates.push(...monthNames)
  // also attempt to capture 'Sept. 21 2025' like constructs
  const isoLike = s.match(/\b\d{4}-\d{2}-\d{2}\b/g)
  if (isoLike) candidates.push(...isoLike)

  for (const c of candidates) {
    try {
      const parsed = parseDateFlexible(c)
      // parseDateFlexible returns ISO string or null
      if (parsed) return parsed
    } catch (e) {}
  }
  return null
}

async function parseDateFlexible(text) {
  if (!text) return null
  const t = String(text).trim()

  // 1) chrono (if installed)
  try {
    const chrono = require('chrono-node')
    const dt = chrono.parseDate(t)
    if (dt) return dt.toISOString()
  } catch (e) {}

  // 2) direct ISO parse via Date.parse
  const parsed = Date.parse(t)
  if (!isNaN(parsed)) return new Date(parsed).toISOString()

  // 3) date-fns parseISO
  try {
    const { parseISO } = require('date-fns')
    const iso = parseISO(t)
    if (iso && !isNaN(iso)) return iso.toISOString()
  } catch (e) {}

  // 4) regex heuristics (month/day, mm/dd, ranges)
  try {
    const r = tryRegexMonthDay(t)
    if (r) return r
  } catch (e) {}

  // 5) scan long prose for candidates
  try {
    const s = scanForDateCandidates(t)
    if (s) return s
  } catch (e) {}

  return null
}

async function main() {
  const rows = await prisma.syllabusItem.findMany({ where: { dueDateISO: null } })
  console.log('found', rows.length)
  let updated = 0
  const skipped = []
  for (const r of rows) {
    const source = r.dueDate || r.description || r.assignment || ''
    let iso = await parseDateFlexible(source)
    // if parse returned an ISO, sanity-check year (2000-2100)
    if (iso) {
      try {
        const y = new Date(iso).getUTCFullYear()
        if (y < 2000 || y > 2100) {
          // reject ancient/future years and try aggressive scan
          iso = null
        }
      } catch (e) { iso = null }
    }
    if (!iso) {
      // second pass: aggressive candidate scanning inside the text
      iso = await scanForDateCandidates(source)
      if (iso) {
        const y = new Date(iso).getUTCFullYear()
        if (y < 2000 || y > 2100) iso = null
      }
    }
    if (iso) {
      await prisma.syllabusItem.update({ where: { id: r.id }, data: { dueDateISO: iso } })
      updated++
      console.log('updated', r.id, iso)
    } else {
      console.log('skipped', r.id, 'could not parse:', source)
      // collect for report
      skipped.push({ id: r.id, source: source.slice(0, 400), suggested: null })
    }
  }
  console.log('done updated', updated)
  // write skipped rows report
  try{
    const fs = require('fs')
    const path = require('path')
    const out = {
      generatedAt: new Date().toISOString(),
      total: rows.length,
      updated,
      skippedCount: skipped.length,
      rows: skipped
    }
  const file = path.resolve(__dirname, 'data', 'skipped_rows.json')
    fs.writeFileSync(file, JSON.stringify(out, null, 2))
    console.log('wrote', file)
  }catch(e){ console.error('could not write report', e) }
  process.exit(0)
}

main().catch((e) => { console.error(e); process.exit(1) })
