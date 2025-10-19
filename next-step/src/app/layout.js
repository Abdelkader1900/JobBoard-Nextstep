import "./globals.css";
import Header from "@/components/Layout/Header";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "Next-Step",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr-FR">
      <body className="pt-[64px]">
        <AuthProvider>
          <Header />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
