import "./globals.css";
import Navigation from "@/components/Navigation";
import { Toaster } from "sonner"; // <--- Importar Toaster

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-slate-950 text-white min-h-screen">
        {/* Configuración del Toaster */}
        <Toaster
          theme="dark"
          position="top-center"
          expand={true}
          richColors
          closeButton
        />

        <div className="flex flex-col md:flex-row min-h-screen">
          <Navigation />
          <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
