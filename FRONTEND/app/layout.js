import "./globals.css";
import ReduxProvider from "@/components/ReduxProvider";
import AuthGuard from "@/components/AuthGuard";

export const metadata = {
  title: "Codex — Master Coding Interviews with Confidence",
  description: "Sharpen your problem-solving skills with real interview questions, structured learning paths, contests, and a powerful coding environment.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Audiowide&family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ReduxProvider>
          <AuthGuard>{children}</AuthGuard>
        </ReduxProvider>
      </body>
    </html>
  );
}
