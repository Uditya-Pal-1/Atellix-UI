import { useState, type FormEvent, type KeyboardEvent } from 'react'

const suggestions = ['react', 'typescript', 'tailwind', 'accessibility', 'motion']

export default function TagInputPreview() {
  const [tags, setTags] = useState(['design-system', 'tokens'])
  const [value, setValue] = useState('')

  const addTag = (raw: string) => {
    const tag = raw.trim().toLowerCase().replace(/[^a-z0-9-]/g, '')
    if (tag && !tags.includes(tag)) setTags((current) => [...current, tag])
    setValue('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addTag(value)
    } else if (event.key === 'Backspace' && !value && tags.length) {
      setTags((current) => current.slice(0, -1))
    }
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    addTag(value)
  }

  return (
    <div className="demo-stack">
      <form onSubmit={onSubmit}>
        <label className="demo-field">
          <span className="demo-field-label">Topics</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setTags((current) => current.filter((item) => item !== tag))}
                aria-label={`Remove ${tag}`}
                style={{
                  padding: '4px 10px', borderRadius: 999, border: '1px solid var(--line, #e7e5e4)',
                  background: 'var(--accent-soft, #fff1e6)', color: 'var(--accent, #ea580c)',
                  fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                }}
              >
                {tag} ×
              </button>
            ))}
            <input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Add a topic…"
              aria-label="Add a topic"
              style={{ flex: 1, minWidth: 120, border: 0, background: 'transparent', font: 'inherit', color: 'inherit', outline: 'none' }}
            />
          </div>
        </label>
        <button className="demo-button demo-button-primary" type="submit">Add topic</button>
      </form>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {suggestions.filter((item) => !tags.includes(item)).map((item) => (
          <button key={item} type="button" className="demo-button" onClick={() => addTag(item)}>+ {item}</button>
        ))}
      </div>
      <span className="demo-hint" aria-live="polite">{tags.length} topic{tags.length === 1 ? '' : 's'} · press Enter or comma to add, Backspace to remove.</span>
    </div>
  )
}
