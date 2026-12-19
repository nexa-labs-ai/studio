import "@fontsource-variable/inter/index.css";
import "./globals.css";
import "./surfaces.css";
export const metadata = {
  title: "Nexa Labs.ai — Team studio",
  description: "Plan, build and share with your team.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
