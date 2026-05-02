export const metadata = { title: "Hermes Dashboard", description: "Panel de control de TAR" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
