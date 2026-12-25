import clients from '../../data/clients.json';
import ClientLogo from './ClientLogo';

export default function Clients({ t }) {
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
