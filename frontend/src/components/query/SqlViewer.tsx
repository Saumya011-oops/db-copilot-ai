import { useEffect, useRef } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { sql } from '@codemirror/lang-sql'
import { oneDark } from '@codemirror/theme-one-dark'
import { EditorState } from '@codemirror/state'
import { Copy, Check } from 'lucide-react'
import { useState } from 'react'

interface SqlViewerProps {
  value: string
  onChange?: (val: string) => void
  readOnly?: boolean
  height?: string
}

export function SqlViewer({ value, onChange, readOnly = false, height = '100%' }: SqlViewerProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!editorRef.current) return

    const extensions = [
      basicSetup,
      sql(),
      oneDark,
      EditorView.theme({
        '&': {
          height,
          backgroundColor: '#0f0f11',
          borderRadius: '0',
        },
        '.cm-scroller': { fontFamily: "'JetBrains Mono', monospace" },
        '.cm-content': { caretColor: '#6366f1', padding: '12px 0' },
        '&.cm-focused .cm-cursor': { borderLeftColor: '#6366f1' },
      }),
    ]

    if (!readOnly && onChange) {
      extensions.push(
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChange(update.state.doc.toString())
          }
        })
      )
    }

    if (readOnly) {
      extensions.push(EditorState.readOnly.of(true))
    }

    const state = EditorState.create({
      doc: value,
      extensions,
    })

    const view = new EditorView({ state, parent: editorRef.current })
    viewRef.current = view

    return () => {
      view.destroy()
      viewRef.current = null
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Sync external value changes
  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const current = view.state.doc.toString()
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      })
    }
  }, [value])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative h-full group">
      <div ref={editorRef} className="h-full overflow-hidden" />
      <button
        onClick={handleCopy}
        className="absolute top-3 right-3 p-1.5 rounded-md bg-zinc-800/80 border border-white/8 text-zinc-400 hover:text-zinc-200 hover:border-white/15 transition-all opacity-0 group-hover:opacity-100"
        title="Copy SQL"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  )
}
