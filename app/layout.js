// app/layout.js
import "./globals.css";

export const metadata = {
  title: "Stepyfy",
  description: "Step-by-step topic explainer with free images",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
