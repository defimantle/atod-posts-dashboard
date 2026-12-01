import type { Metadata } from "next";
import { QueryProvider } from "@/components/providers/QueryProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atod Posts Dashboard",
  description:
    "Responsive Next.js posts management dashboard powered by TanStack Query, Axios, Formik, and Yup.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] selection:bg-blue-600/15 selection:text-blue-700 dark:selection:text-blue-300">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
