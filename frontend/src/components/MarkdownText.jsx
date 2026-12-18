import React from 'react'

function renderInline(text) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={idx}>{part.slice(1, -1)}</code>
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>
  })
}

export default function MarkdownText({ text = '' }) {
  const blocks = text.split(/```[\w]*\n?([\s\S]*?)```/g)

  return (
    <div className="md-content">
      {blocks.map((block, bIdx) => {
        // Odd indices are fenced code blocks
        if (bIdx % 2 === 1) {
          return (
            <pre key={bIdx}>
              <code>{block.trim()}</code>
            </pre>
          )
        }

        const lines = block.split('\n')
        const elements = []
        let listItems = []
        let listType = null

        const flushList = (keyPrefix) => {
          if (!listItems.length) return
          if (listType === 'ol') {
            elements.push(
              <ol key={`${keyPrefix}-ol`}>
                {listItems.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ol>
            )
          } else {
            elements.push(
              <ul key={`${keyPrefix}-ul`}>
                {listItems.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ul>
            )
          }
          listItems = []
          listType = null
        }

        lines.forEach((rawLine, idx) => {
          const line = rawLine.trim()
          if (!line) {
            flushList(`${bIdx}-${idx}`)
            return
          }
          if (line.startsWith('### ')) {
            flushList(`${bIdx}-${idx}`)
            elements.push(<h3 key={`${bIdx}-${idx}`}>{renderInline(line.slice(4))}</h3>)
          } else if (line.startsWith('## ')) {
            flushList(`${bIdx}-${idx}`)
            elements.push(<h2 key={`${bIdx}-${idx}`}>{renderInline(line.slice(3))}</h2>)
          } else if (line.startsWith('# ')) {
            flushList(`${bIdx}-${idx}`)
            elements.push(<h1 key={`${bIdx}-${idx}`}>{renderInline(line.slice(2))}</h1>)
          } else if (/^[-*]\s+/.test(line)) {
            if (listType && listType !== 'ul') flushList(`${bIdx}-${idx}`)
            listType = 'ul'
            listItems.push(line.replace(/^[-*]\s+/, ''))
          } else if (/^\d+\.\s+/.test(line)) {
            if (listType && listType !== 'ol') flushList(`${bIdx}-${idx}`)
            listType = 'ol'
            listItems.push(line.replace(/^\d+\.\s+/, ''))
          } else {
            flushList(`${bIdx}-${idx}`)
            elements.push(<p key={`${bIdx}-${idx}`}>{renderInline(line)}</p>)
          }
        })
        flushList(`${bIdx}-end`)
        return <React.Fragment key={bIdx}>{elements}</React.Fragment>
      })}
    </div>
  )
}
