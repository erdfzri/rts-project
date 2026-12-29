import { useSiteData } from '../../lib/siteData';
import ClientLogo from './ClientLogo';

export default function Clients({ t }) {
  const { clients } = useSiteData();

  return (
    <section id="clients" className="section">
      <div className="container">
        <h2 className="reveal">{t['clients-title']}</h2>
        <ul className="clients-grid">
          {clients.map((client) => (
            <li key={client.name}>
              <ClientLogo client={client} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
