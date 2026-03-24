import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MOCA",
  description: "Mobility coordination AI - MOCA",
};

// Console output - Modern tech company style
function logConsoleMessage() {
  const styles = {
    title:
      "color: #fa812f; font-size: 48px; font-weight: 900; letter-spacing: 2px;",
    subtitle: "color: #94a3b8; font-size: 28px; font-weight: 500;",
    text: "color: #cbd5e1; font-size: 26px; font-weight: 500;",
    highlight: "color: #60a5fa; text-decoration: underline;",
  };

  console.log("%cMOCA %c🗺️", styles.title, "font-size: 28px;");
  console.log(
    "%cMobility Coordination AI | Building the future of transportation",
    styles.subtitle,
  );
  console.log(
    "%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
    "color: #fa812f;",
  );
  console.log("%c👋 Welcome! Thanks for using MOCA.", styles.text);
  console.log(
    "%c📖 Docs: %chttps://moca-jet.vercel.app/about",
    styles.text,
    styles.highlight,
  );
  console.log(
    "%c🐛 Found a bug? %cReport it on GitHub!",
    styles.text,
    styles.highlight,
  );
  console.log(
    "%c⭐ Love MOCA? %cGive us a star on GitHub!",
    styles.text,
    styles.highlight,
  );
  console.log(
    "%c🔗 GitHub: %chttps://github.com/chi1180/MOCA",
    styles.text,
    styles.highlight,
  );
  console.log(
    "%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
    "color: #fa812f;",
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
        <script
          // biome-ignore lint:reason
          dangerouslySetInnerHTML={{
            __html: `(${logConsoleMessage.toString()})();`,
          }}
        />
      </head>
      <body className={`${notoSansJP.variable} antialiased`}>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#363636",
              color: "#fff",
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: "#fa812f",
                secondary: "#fff",
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fff",
              },
            },
          }}
        />
        {children}
        <footer className="bg-text-secondary text-text-accent py-12 text-center border-t-2 border-t-text-primary">
          © 2025 MOCA. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
