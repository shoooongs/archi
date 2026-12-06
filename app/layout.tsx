import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// 기본 서체: Pretendard (가변 폰트 하나에 모든 굵기·모든 한글 음절 포함, SIL OFL 1.1)
const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Archi",
  description: "생각을 그냥 흘려보내지 말고",
  appleWebApp: {
    capable: true,
    title: "Archi",
    // 상태 바를 반투명하게 해서 콘텐츠가 노치 영역까지 확장되도록
    statusBarStyle: "black-translucent",
  },
};

// viewport와 themeColor는 metadata가 아닌 별도 export로 분리 (Next.js 요구 사항)
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  // iPhone 노치·Dynamic Island 영역까지 콘텐츠를 확장
  viewportFit: "cover",
  themeColor: "#000000",
};

// 화면이 처음 그려지기 전에 저장된 테마 class를 <html>에 건다.
// React가 설정을 불러온 뒤에 바꾸면 첫 순간은 라이트 색으로 그려지고,
// iOS 26 Safari가 그 색으로 시계 줄·주소창 뒤를 칠한 채 안 바꾸는 경우가 있다.
const THEME_SCRIPT = `try{var s=(JSON.parse(localStorage.getItem('mind-dump-v1')||'{}').settings)||{};
var w=typeof s.winter==='boolean'?s.winter:s.christmas===true;var c=document.documentElement.classList;
if(w||s.darkMode)c.add('dark');if(w)c.add('winter');}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      // 위 스크립트가 class를 미리 바꿔 두니 서버 HTML과 다른 건 정상
      suppressHydrationWarning
      className={`${pretendard.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Explicit viewport — insurance alongside Next.js viewport export */}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"
        />
        {/* Nanum Myeongjo — Korean serif web font */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
