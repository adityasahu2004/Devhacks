"use client"

import { useState } from 'react'

export default function AddSyllabusPage(){
  const [file, setFile] = useState<File | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [preview, setPreview] = useState<any[] | null>(null)

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return setMessage('Please choose a file (.csv, .docx or .pdf)')
    const form = new FormData()
    form.append('file', file)
    setMessage('Uploading...')
      try{
        // Read file as base64 and POST JSON to pages API fallback to avoid app-router multipart issues
        const arr = await file.arrayBuffer()
        const b64 = Buffer.from(arr).toString('base64')
        const res = await fetch('/api/syllabus/upload-fallback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename: file.name, data: b64 }) })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Upload failed')
        setMessage(`Saved ${data.count} items.`)
        setPreview(data.items || null)
      }catch(err:any){
        setMessage(err.message)
    }
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Add Syllabus</h1>
        <form onSubmit={handleUpload} className="space-y-4">
          <input type="file" accept=".csv,.docx,.pdf" onChange={e=>setFile(e.target.files?.[0]||null)} />
          <button className="px-4 py-2 bg-accent text-accent-foreground rounded">Upload and Save</button>
        </form>
        {message && <div className="mt-4">{message}</div>}
        {preview && (
          <div className="mt-6 bg-muted p-4 rounded">
            <h3 className="font-bold mb-2">Preview (first 5)</h3>
            <ul className="space-y-2">
              {preview.slice(0,5).map((p,i)=>(
                <li key={i} className="text-sm">
                  <strong>{p.assignment}</strong> — {p.dueDate || 'No due date'} — {p.maxPoints ?? 'N/A'} pts
                  <div className="text-xs text-muted-foreground">{(p.description||'').slice(0,200)}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
