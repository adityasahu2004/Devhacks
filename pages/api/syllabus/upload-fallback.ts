import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'
import { parse } from 'csv-parse/sync'
import mammoth from 'mammoth'
import pdf from 'pdf-parse'
import { parse as dfParse } from 'date-fns'
let chrono: any = null
try {
  // use eval to call require so the bundler doesn't try to resolve chrono-node at build time
  // eslint-disable-next-line no-eval
  // @ts-ignore
  chrono = eval('require')('chrono-node')
} catch (e) {
  chrono = null
}

function parseDateFlexible(text: string): Date | null {
  if (!text) return null
  // try chrono first if present
  try {
    if (chrono && typeof chrono.parseDate === 'function') {
      const c = chrono.parseDate(text)
      if (c) return c
    }
  } catch (e) {
    // ignore
  }

  // quick regex to capture common formats like 'Sep 21 2025' or '21 Sep 2025' or '2025-09-21'
  const isoMatch = text.match(/(\d{4}-\d{2}-\d{2})/)
  if (isoMatch) return new Date(isoMatch[1])

  const patterns = ["MMM d yyyy","MMMM d, yyyy","MMM d, yy","M/d/yyyy","M/d/yy"]
  for (const p of patterns) {
    try {
      const d = dfParse(text, p, new Date())
      if (!isNaN(d.getTime())) return d
    } catch (e) { /* ignore */ }
  }

  // last resort: try Date.parse
  const parsed = Date.parse(text)
  if (!isNaN(parsed)) return new Date(parsed)
  return null
}

function parseAssignmentsFromText(text: string) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  const dueRegex = /(due|deadline)[:\-]?\s*(.+)/i
  const pointsRegex = /(\d+)\s*(points|pts)/i
  const profRegex = /(?:Professor|Prof\.?|Instructor|TA)[:\-\s]*([A-Z][a-zA-Z .,-]+)/i
  const courseRegex = /(Course|Class|COS|MATH|ENG|HIST|BIO)[:\-\s]*([A-Za-z0-9 -]+)/i
  const assignments: any[] = []
  let current: any = { assignment: '', dueDate: '', maxPoints: null, description: '' }

  for (const line of lines) {
    if (/assignment|draft|paper|project|review|exam|quiz/i.test(line)) {
      if (current.assignment) assignments.push(current)
      current = { assignment: line, dueDate: '', maxPoints: null, description: line }
      continue
    }
    const mDue = dueRegex.exec(line)
    if (mDue) current.dueDate = mDue[2]
    const mPts = pointsRegex.exec(line)
    if (mPts) current.maxPoints = parseInt(mPts[1])
    const mProf = profRegex.exec(line)
    if (mProf) current.professor = mProf[1].trim()
    const mCourse = courseRegex.exec(line)
    if (mCourse) current.course = mCourse[2].trim()
    current.description += ' ' + line
  }
  if (current.assignment) assignments.push(current)
  return assignments
}

async function tryParseBuffer(filename: string, buffer: Buffer) {
  let text = ''
  if (filename.endsWith('.csv')) {
    text = buffer.toString('utf8')
    const records = parse(text, { columns: true, trim: true }) as any[]
    return { type: 'csv', records }
  }

  if (filename.endsWith('.docx')) {
    const res = await mammoth.extractRawText({ buffer })
    text = res.value
  } else if (filename.endsWith('.pdf')) {
    const res: any = await pdf(buffer)
    text = res.text
  } else if (filename.endsWith('.txt')) {
    // treat plain text files as UTF-8 syllabus text
    text = buffer.toString('utf8')
  } else {
    // fallback: if buffer looks like text (no NUL bytes) treat as text, otherwise error
    const hasNull = buffer.includes(0)
    if (!hasNull) {
      text = buffer.toString('utf8')
    } else {
      throw new Error('unsupported file type')
    }
  }

  const items = parseAssignmentsFromText(text)
  return { type: 'text', items }
}

async function callGeminiForAssignments(text: string) {
  const url = process.env.GEMINI_API_URL
  const key = process.env.GEMINI_API_KEY
  if (!url || !key) return null
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({ prompt: `Extract syllabus items from the following text as JSON array with keys assignment,dueDate,maxPoints,description,course,professor. Text:\n\n${text}`, max_tokens: 8000 })
    })
    const txt = await resp.text()
    // attempt JSON parse
    try {
      const parsed = JSON.parse(txt)
      if (Array.isArray(parsed)) return parsed
      if (parsed.items && Array.isArray(parsed.items)) return parsed.items
      return null
    } catch (e) {
      // try to extract JSON-like substring
      const m = txt.match(/\[\s*\{[\s\S]*\}\s*\]/)
      if (m) {
        try { return JSON.parse(m[0]) } catch (err) { return null }
      }
      return null
    }
  } catch (e) {
    console.error('gemini call failed', e)
    return null
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
    const body = req.body
    if (!body || !body.filename || !body.data) return res.status(400).json({ error: 'filename+data required' })

    const filename: string = body.filename
    const b64: string = body.data
    const buf = Buffer.from(b64, 'base64')

    // CSV special-case: parse and insert rows
    if (filename.endsWith('.csv')) {
      const text = buf.toString('utf8')
      const records = parse(text, { columns: true, trim: true }) as any[]
      const created: any[] = []
      for (const r of records) {
        // try to map common CSV headers to our extended schema
        const assignment = r['Assignment'] || r['assignment'] || r['Title'] || 'Untitled'
        const dueRaw = r['Due Date'] || r['due_date'] || r['Due'] || null
        let dueISO: Date | null = null
        if (dueRaw) {
          const parsed = parseDateFlexible(dueRaw)
          if (parsed) dueISO = parsed
        }
        const maxPoints = r['Max Points'] ? parseInt(r['Max Points']) : null
        const course = r['Course'] || r['course'] || null
        const professor = r['Professor'] || r['professor'] || null

        const item = await prisma.syllabusItem.create({ data: {
          assignment,
          dueDate: dueRaw || null,
          dueDateISO: dueISO || null,
          maxPoints,
          description: r['Description'] || null,
          originalFile: filename,
          course,
          professor,
          itemType: r['Type'] || r['type'] || null,
        }})
        created.push(item)
      }
      return res.json({ count: created.length, items: created })
    }

    // docx/pdf -> extract text
    const parsed = await tryParseBuffer(filename, buf)
  let items: any[] = []
  if (parsed.type === 'text') items = parsed.items || []
  if (!items || !Array.isArray(items)) items = []

  // if heuristics produced nothing or no dates were found, try LLM fallback
  const hasDates = items.some((it:any)=>!!it.dueDate)
  if ((items.length === 0 || !hasDates) && (process.env.GEMINI_API_URL && process.env.GEMINI_API_KEY)) {
    try {
      const txt = await (async ()=>{
        if (filename.endsWith('.docx')) {
          const res = await mammoth.extractRawText({ buffer: buf })
          return res.value
        }
        if (filename.endsWith('.pdf')) {
          const res:any = await pdf(buf)
          return res.text
        }
        return ''
      })()
      if (txt) {
        const llmItems = await callGeminiForAssignments(txt)
        if (Array.isArray(llmItems) && llmItems.length) items = llmItems
      }
    } catch(e){ /* ignore */ }
  }

    const created: any[] = []
    for (const it of items) {
  // normalize due date to ISO with flexible parser
  let dueISO: Date | null = null
  const dateCandidate = it.dueDate || it.description || ''
  const parsedDate = parseDateFlexible(dateCandidate)
  if (parsedDate) dueISO = parsedDate

      // basic type heuristics
  let itemType = 'other'
      if (/quiz|midterm|exam|final|test/i.test(it.assignment + ' ' + (it.description||''))) itemType = 'exam'
      if (/quiz/i.test(it.assignment+'')) itemType = 'quiz'
      if (/assignment|project|homework|essay/i.test(it.assignment+'')) itemType = 'assignment'
      if (/reading|chapter|read/i.test(it.assignment+'')) itemType = 'reading'

      // simple dedupe: avoid creating exact duplicate assignment + dueDate + originalFile
      const exists = await prisma.syllabusItem.findFirst({ where: { assignment: it.assignment || 'Untitled', dueDate: it.dueDate || null, originalFile: filename } })
      if (exists) {
        created.push(exists)
        continue
      }

      const row = await prisma.syllabusItem.create({ data: {
        assignment: it.assignment || 'Untitled',
        dueDate: it.dueDate || null,
        dueDateISO: dueISO || null,
        maxPoints: it.maxPoints || null,
        description: it.description || null,
        originalFile: filename,
        course: it.course || null,
        professor: it.professor || null,
        itemType,
      }})
      created.push(row)
    }

    return res.json({ count: created.length, items: created })
  } catch (e: any) {
    console.error('upload-fallback error', e)
    return res.status(500).json({ error: String(e) })
  }
}
