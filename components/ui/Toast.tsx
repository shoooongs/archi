/** useToast와 짝: message가 있을 때만 그리고 visible로 페이드 인/아웃 */
export default function Toast({ message, visible }: { message: string | null; visible: boolean }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className={`fixed bottom-8 left-1/2 z-[200] px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg pointer-events-none backdrop-blur-md transition-all duration-300 bg-black/[0.82] text-white/90 dark:bg-white/10 dark:text-white/88 dark:border dark:border-white/[0.1] ${visible ? 'opacity-100' : 'opacity-0'}`}
      style={{ transform: `translateX(-50%) translateY(${visible ? 0 : 8}px)` }}
    >
      {message}
    </div>
  );
}
