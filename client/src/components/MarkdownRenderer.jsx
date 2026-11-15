import React from 'react';

function inline(text, keyPrefix) {
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  return text.split(pattern).filter(Boolean).map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('`')) return <code key={key}>{part.slice(1, -1)}</code>;
    if (part.startsWith('**')) return <strong key={key}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*')) return <em key={key}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) { const href = link[2]; const safe = /^(https?:|mailto:|\/|#)/i.test(href); return safe ? <a key={key} href={href} target={/^https?:/i.test(href) ? '_blank' : undefined} rel="noreferrer">{link[1]}</a> : link[1]; }
    return part;
  });
}
function isTableRow(line) { return /^\s*\|.*\|\s*$/.test(line); }
function cells(line) { return line.trim().replace(/^\||\|$/g, '').split('|').map((v) => v.trim()); }

export default function MarkdownRenderer({ content = '' }) {
  const lines = content.replace(/\r/g, '').split('\n'); const blocks = []; let i = 0; let key = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const fence = line.match(/^```(.*)$/);
    if (fence) { const lang = fence[1].trim(); i++; const code = []; while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]); i++; blocks.push(<pre key={key++}><code className={lang ? `language-${lang}` : undefined}>{code.join('\n')}</code></pre>); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) { const Tag = `h${heading[1].length}`; blocks.push(<Tag key={key++}>{inline(heading[2], `h${key}`)}</Tag>); i++; continue; }
    if (/^\s*>/.test(line)) { const quote = []; while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, '')); blocks.push(<blockquote key={key++}>{quote.map((part, n) => <p key={n}>{inline(part, `quote-${key}-${n}`)}</p>)}</blockquote>); continue; }
    if (isTableRow(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const headers = cells(line); i += 2; const rows = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(cells(lines[i++]));
      blocks.push(<div className="markdown-table-wrap" key={key++}><table><thead><tr>{headers.map((cell, n) => <th key={n}>{inline(cell, `th-${key}-${n}`)}</th>)}</tr></thead><tbody>{rows.map((row, r) => <tr key={r}>{headers.map((_, n) => <td key={n}>{inline(row[n] || '', `td-${key}-${r}-${n}`)}</td>)}</tr>)}</tbody></table></div>); continue;
    }
    if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line); const items = []; const rx = ordered ? /^\s*\d+[.)]\s+(.+)$/ : /^\s*[-*+]\s+(.+)$/;
      while (i < lines.length && rx.test(lines[i])) items.push(lines[i++].match(rx)[1]);
      const Tag = ordered ? 'ol' : 'ul'; blocks.push(<Tag key={key++}>{items.map((item, n) => <li key={n}>{inline(item, `li-${key}-${n}`)}</li>)}</Tag>); continue;
    }
    const paragraph = [line.trim()]; i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\s*[-*+]\s|\s*\d+[.)]\s)/.test(lines[i]) && !isTableRow(lines[i])) paragraph.push(lines[i++].trim());
    blocks.push(<p key={key++}>{paragraph.map((part, n) => <React.Fragment key={n}>{n > 0 && ' '}{inline(part, `p-${key}-${n}`)}</React.Fragment>)}</p>);
  }
  return <div className="markdown-content">{blocks}</div>;
}
