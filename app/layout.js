import "./globals.css";

export const metadata = {
  title: "PageLink — Host HTML, get an easy link",
  description: "Upload an HTML file or paste code and get a clean, easy-to-remember link to share anywhere.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
