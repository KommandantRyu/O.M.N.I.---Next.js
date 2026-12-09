/* Root layout: fonts, theme init (no-FOUC), Toast, global CSS. */
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "O.M.N.I — Campus Organization Portal",
  description: "Student organization portal",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=DM+Sans:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        {/* No-FOUC theme init */}
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `
              (function(){
                try{
                  var t=localStorage.getItem('theme');
                  var d = t==='dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if(d) document.documentElement.setAttribute('data-theme','dark');
                }catch(e){}
              })();
            `,
          }}
        />
      </head>
      <body className={""}>{children}</body>
    </html>
  );
}
