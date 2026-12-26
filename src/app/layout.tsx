import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: { default: "Pets Hub · A little care, every day", template: "%s · Pets Hub" }, description: "Your local companion for everyday pet care in India." };
export default function RootLayout({ children }: Readonly<{
    children: React.ReactNode;
}>) {
    return <html lang="en-IN">
        <body>{children}</body>
    </html>;
}
