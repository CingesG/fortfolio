import './globals.css';
import { Orbitron, Exo_2 } from 'next/font/google';

const orbitron = Orbitron({ subsets: ['latin'], variable: '--font-orbitron' });
const exo = Exo_2({ subsets: ['latin'], variable: '--font-exo' });

export const metadata = {
  title: 'Chinges | Creative Full Stack Developer',
  description: 'Portfolio — Gantumur Chinges',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${orbitron.variable} ${exo.variable} antialiased dark`}>
      <body className="bg-[#050508] text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
