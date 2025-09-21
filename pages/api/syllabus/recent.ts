import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/prisma'

async function hasColumn(table: string, column: string) {
  try {
    // PRAGMA table_info returns rows with 'name' column
    const info: any = await prisma.$queryRawUnsafe(`PRAGMA table_info("${table}")`)
    if (!info || !Array.isArray(info)) return false
    return info.some((r: any) => r.name === column)
  } catch (e) {
    return false
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const useDue = await hasColumn('SyllabusItem', 'dueDateISO')
    let rows
    if (useDue) {
      rows = await prisma.syllabusItem.findMany({ orderBy: [{ dueDateISO: 'asc' }, { createdAt: 'desc' }], take: 100 })
    } else {
      rows = await prisma.syllabusItem.findMany({ orderBy: { createdAt: 'desc' }, take: 100 })
    }
    return res.json({ count: rows.length, items: rows })
  } catch (e: any) {
    console.error('recent error', e)
    return res.status(500).json({ error: String(e) })
  }
}
