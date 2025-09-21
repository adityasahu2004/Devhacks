Syllabus upload

- New route: `POST /api/syllabus/upload` accepts a CSV file (multipart/form-data) with headers: Assignment, Due Date, Max Points, Description
- Client page: `/add-syllabus` uploads CSV and inserts rows into SQLite (Prisma SyllabusItem table)

Dependencies to install:

```bash
npm install csv-parse
npx prisma generate
npx prisma db push
```

CSV tips:
- Ensure the CSV uses headers like `Assignment,Due Date,Max Points,Description`.
- The upload parser tolerates common header casing variations.

Security note: This is a simple uploader for development. In production, add auth and file size checks.
