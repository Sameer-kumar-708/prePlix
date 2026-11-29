import "./globals.css";
import ReduxProvider from "@/components/ReduxProvider";
import AuthGuard from "@/components/AuthGuard";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata = {
  title: "PREPLIX - Master DSA & Coding Interviews",
  description:
    "Structured DSA practice, real-time code execution, company-wise interview problems, and progress tracking built for serious learners.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ThemeProvider>
          <ReduxProvider>
            <AuthGuard>{children}</AuthGuard>
          </ReduxProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
