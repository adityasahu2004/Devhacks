const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

async function main() {
  const prisma = new PrismaClient()
  try {
    const terms = [
      'There will be 3 major assignments',
      'The first major assignment is a rhetorical analysis',
      'Recent Uploads',
      '9/21/2025'
    ]

    const or = []
    for (const t of terms) {
      or.push({ description: { contains: t } })
      or.push({ assignment: { contains: t } })
      or.push({ dueDate: { contains: t } })
    }

    const rows = await prisma.syllabusItem.findMany({ where: { OR: or } })
    if (!rows.length) {
      console.log('no matching syllabus rows found')
      await prisma.$disconnect()
      return
    }

    const outDir = path.resolve(__dirname, 'data')
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })
    const backupFile = path.join(outDir, 'removed_syllabus_backup.json')
    fs.writeFileSync(backupFile, JSON.stringify(rows, null, 2))

    const ids = rows.map((r) => r.id)
    const del = await prisma.syllabusItem.deleteMany({ where: { id: { in: ids } } })
    console.log('backed up', rows.length, 'rows to', backupFile)
    console.log('deleted', del.count, 'rows')
    await prisma.$disconnect()
  } catch (e) {
    console.error(e)
    try { await prisma.$disconnect() } catch (__) {}
    process.exit(1)
  }
}

main()
