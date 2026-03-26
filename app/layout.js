import './globals.css';
import 'leaflet/dist/leaflet.css';

export const metadata = {
  title: 'SASQ-WASH CRM',
  description: 'CRM avec vraie carte pour SASQ-WASH',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
