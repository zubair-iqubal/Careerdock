/**
 * Very light markdown → React elements converter.
 * Handles: **bold**, `code`, bullet lists (- or •), numbered lists, line breaks.
 */
export function renderMarkdown(text) {
  const lines = text.split('\n');
  const elements = [];
  let listItems = [];
  let key = 0;

  const flushList = () => {
    if (listItems.length) {
      elements.push(
        <ul key={key++} style={{ paddingLeft: 18, margin: '6px 0' }}>
          {listItems.map((item, i) => (
            <li key={i} style={{ margin: '3px 0', lineHeight: 1.6 }}>
              {inlineFormat(item)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, i) => {
    const bulletMatch = line.match(/^[-•*]\s+(.*)/);
    const numMatch    = line.match(/^\d+\.\s+(.*)/);

    if (bulletMatch || numMatch) {
      listItems.push((bulletMatch || numMatch)[1]);
    } else {
      flushList();
      if (line.trim() === '') {
        elements.push(<br key={key++} />);
      } else {
        elements.push(
          <span key={key++} style={{ display: 'block', lineHeight: 1.65 }}>
            {inlineFormat(line)}
          </span>
        );
      }
    }
  });

  flushList();
  return elements;
}

function inlineFormat(text) {
  // Split on **bold** and `code`
  const parts = text.split(/(\*\*.*?\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} style={{ color: '#6ee7b7', fontWeight: 500 }}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: '12px',
          background: 'rgba(255,255,255,0.06)',
          padding: '1px 5px',
          borderRadius: 4,
        }}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
