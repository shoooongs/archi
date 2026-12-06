// 메모 본문은 타임라인에선 일반 텍스트, 집중 에디터에선 HTML로 저장된다.
// 이 파일은 그 둘 사이를 오가는 변환 함수와 날짜 표시를 모아 둔다.

/**
 * HTML 문자열을 '읽기만 하는' DOM으로 바꾼다.
 * document.createElement로 만든 div에 innerHTML을 넣으면 <img onerror> 같은 게 실제로 실행되지만,
 * DOMParser로 만든 문서는 스크립트도 이미지 로딩도 안 일어난다 (가져오기한 JSON 대비).
 */
function parseHtml(html: string): HTMLElement {
  return new DOMParser().parseFromString(html, 'text/html').body;
}

const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'BLOCKQUOTE', 'LI', 'UL', 'OL', 'HR']);

/**
 * HTML → 줄바꿈이 살아 있는 일반 텍스트 (목록 미리보기·복사·이메일용).
 * textContent는 <br>과 문단 경계를 버리니까 직접 돌면서 줄바꿈을 넣는다.
 * 일반 텍스트 메모는 그대로 돌려준다.
 */
export function htmlToText(html: string): string {
  if (!html.includes('<')) return html;
  const d = parseHtml(html);

  let out = '';
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) { out += node.textContent ?? ''; return; }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName === 'BR') { out += '\n'; return; }
    const isBlock = BLOCK_TAGS.has(node.tagName);
    if (isBlock && out && !out.endsWith('\n')) out += '\n';
    node.childNodes.forEach(walk);
    if (isBlock && !out.endsWith('\n')) out += '\n';
  };
  d.childNodes.forEach(walk);
  return out.replace(/\n{3,}/g, '\n\n').trim();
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
