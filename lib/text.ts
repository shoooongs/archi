// 메모 본문은 타임라인에선 일반 텍스트, 집중 에디터에선 HTML로 저장된다.
// 이 파일은 그 둘 사이를 오가는 변환 함수와 날짜 표시를 모아 둔다.

/** HTML → 일반 텍스트 (목록 미리보기용) */
export function stripHtml(html: string): string {
  if (!html.includes('<')) return html;
  const d = document.createElement('div');
  d.innerHTML = html;
  return d.textContent || '';
}

/** HTML → 문단 구분이 살아 있는 일반 텍스트 (복사·이메일용) */
export function htmlToPlainText(html: string): string {
  const d = document.createElement('div');
  d.innerHTML = html;
  return (d.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
}

/** 일반 텍스트 → 에디터에 넣을 HTML. 이미 HTML이면 그대로 둔다. */
export function textToHtml(text: string): string {
  if (!text.trim()) return '';
  if (text.includes('<')) return text;
  return text
    .split(/\n\n+/)
    .map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

function nodeToMd(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent || '';
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as HTMLElement;
  const inner = () => Array.from(el.childNodes).map(nodeToMd).join('');

  switch (el.tagName.toLowerCase()) {
    case 'h1': return `# ${inner().trim()}\n\n`;
    case 'h2': return `## ${inner().trim()}\n\n`;
    case 'h3': return `### ${inner().trim()}\n\n`;
    case 'hr': return '---\n\n';
    case 'br': return '\n';
    case 'blockquote': return `> ${inner().trim()}\n\n`;
    case 'p': { const c = inner(); return c.trim() ? `${c}\n\n` : ''; }
    case 'b':
    case 'strong': return `**${inner()}**`;
    case 'u': return `<u>${inner()}</u>`;
    case 'i':
    case 'em': return `*${inner()}*`;
    case 'ul':
      return Array.from(el.children).map((li) => `- ${li.textContent?.trim() ?? ''}\n`).join('') + '\n';
    case 'ol':
      return Array.from(el.children).map((li, i) => `${i + 1}. ${li.textContent?.trim() ?? ''}\n`).join('') + '\n';
    default: return inner();
  }
}

/** HTML → 마크다운 (MD 파일 저장용) */
export function htmlToMarkdown(html: string): string {
  const d = document.createElement('div');
  d.innerHTML = html;
  return Array.from(d.childNodes).map(nodeToMd).join('').replace(/\n{3,}/g, '\n\n').trim();
}

/** 1분 안: '방금', 올해: 'MM.DD HH:mm', 그 전: 'YYYY.MM.DD HH:mm' */
export function formatTimestamp(ts: number): string {
  if (Date.now() - ts < 60_000) return '방금';
  const d   = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  const md   = `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return d.getFullYear() === new Date().getFullYear()
    ? `${md} ${time}`
    : `${d.getFullYear()}.${md} ${time}`;
}
