import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { parse } from 'csv-parse/sync'
import mammoth from 'mammoth'
import pdf from 'pdf-parse'

function parseAssignmentsFromText(text: string) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  const dueRegex = /(due|deadline)[:\-]?\s*(.+)/i
  const pointsRegex = /(\d+)\s*(points|pts)/i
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
    current.description += ' ' + line
  }
  if (current.assignment) assignments.push(current)
  return assignments
}

async function callLLMForAssignments(text: string) {
  const key = process.env.GEMINI_API_KEY
  const url = process.env.GEMINI_API_URL
  if (!key || !url) return null

  const prompt = `Extract a JSON array of assignments from the following syllabus text. Return ONLY valid JSON.\nOutput format: [{"assignment":"...","dueDate":"...","maxPoints":number or null,"description":"..."}]\n\nText:\n${text}`
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({ prompt })
    })
    if (!res.ok) return null
    const body = await res.text()
    try { return JSON.parse(body) } catch (e) {
      const m = body.match(/\[\s*\{[\s\S]*\}\s*\]/)
      if (m) return JSON.parse(m[0])
      return null
    }
  } catch (e) { return null }
}

export async function POST(req: Request) {
  try {
    const form = await req.formData()
    const file = form.get('file') as any
    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })

    const filename: string = file.name || 'file'
    const buffer = await file.arrayBuffer()

    let text = ''
    if (filename.endsWith('.csv')) {
      text = new TextDecoder().decode(buffer)
      const records = parse(text, { columns: true, trim: true }) as any[]
      const created: any[] = []
      for (const r of records) {
        const item = await prisma.syllabusItem.create({ data: {
          assignment: r['Assignment'] || r['assignment'] || r['Title'] || 'Untitled',
          dueDate: r['Due Date'] || r['due_date'] || r['Due'] || null,
          maxPoints: r['Max Points'] ? parseInt(r['Max Points']) : null,
          description: r['Description'] || null,
          originalFile: filename,
        }})
        created.push(item)
      }
      return NextResponse.json({ count: created.length, items: created })
    }

    const uint8 = Buffer.from(buffer)
    if (filename.endsWith('.docx')) {
      const res = await mammoth.extractRawText({ buffer: uint8 })
      text = res.value
    } else if (filename.endsWith('.pdf')) {
      const res: any = await pdf(uint8)
      text = res.text
    } else {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 })
    }

    let items: any[] | null = await callLLMForAssignments(text)
    if (!items || !Array.isArray(items)) items = parseAssignmentsFromText(text)

    const created: any[] = []
    for (const it of items) {
      const row = await prisma.syllabusItem.create({ data: {
        assignment: it.assignment || 'Untitled',
        dueDate: it.dueDate || null,
        maxPoints: it.maxPoints || null,
        description: it.description || null,
        originalFile: filename,
      }})
      created.push(row)
    }

    return NextResponse.json({ count: created.length, items: created })
  } catch (e:any) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
