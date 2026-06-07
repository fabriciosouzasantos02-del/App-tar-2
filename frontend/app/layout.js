import './globals.css';
import { Toaster } from 'sonner';
import BottomNav from '@/components/BottomNav';

export const metadata = {
  title: 'Mapa Estrelar — Sua jornada cósmica',
  description: 'Plataforma premium de astrologia, numerologia, tarot e autoconhecimento. Mapa astral completo com IA.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="pb-16 md:pb-0">
        {children}
        <BottomNav />
        <Toaster theme="light" position="top-right" richColors />
      </body>
    </html>
  );
}
