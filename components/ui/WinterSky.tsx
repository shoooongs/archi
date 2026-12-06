// 윈터 테마 배경: 네이비 밤하늘 + 별 + 천천히 내리는 눈.
// 화면을 만지지 않도록 pointer-events-none, 움직임 줄이기 설정이면 눈은 멈춘다.

const FLAKES = 28;

// 렌더 때마다 위치가 바뀌지 않게 index로 고정된 의사 난수를 쓴다
function seeded(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export default function WinterSky() {
  return (
    <div aria-hidden className="winter-sky absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: FLAKES }, (_, i) => {
        const size = 2 + seeded(i, 1) * 3.5;
        return (
          <span
            key={i}
            className="snowflake motion-reduce:hidden"
            style={{
              left: `${seeded(i, 2) * 100}%`,
              width: size,
              height: size,
              opacity: 0.35 + seeded(i, 3) * 0.5,
              animationDuration: `${11 + seeded(i, 4) * 12}s`,
              animationDelay: `-${seeded(i, 5) * 20}s`,
            }}
          />
        );
      })}
    </div>
  );
}
