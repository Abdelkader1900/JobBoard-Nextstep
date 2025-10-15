import "./globals.css";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
// Empêche FontAwesome d'injecter automatiquement le CSS (problème avec SSR)
config.autoAddCss = false;
import Header from "@/components/Layout/Header";

export const metadata = {
  title: "Next-Step",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr-FR">
      <body className="pt-[64px]">
        <Header />
        {children}
      </body>
    </html>
  );
}
