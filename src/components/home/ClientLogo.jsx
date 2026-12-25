/** Round logo. The disc takes the image's own background colour, so no square shows. */
export default function ClientLogo({ client }) {
  const className = [
    'client-logo',
    client.darkLogo && 'client-logo-dark',
    client.inset && 'client-logo-inset',
  ]
    .filter(Boolean)
    .join(' ');

  return <img src={client.image} alt={client.name} loading="lazy" className={className} />;
}
