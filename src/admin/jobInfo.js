import { SERVICE_IDS } from '../data/services';
import home from '../locales/home.json';

export const STATUSES = [
  { id: 'planned', label: 'Dijadwalkan' },
  { id: 'in_progress', label: 'Dikerjakan' },
  { id: 'done', label: 'Selesai' },
  { id: 'cancelled', label: 'Batal' },
];

export const OPEN_STATUSES = ['planned', 'in_progress'];

export const statusLabel = (id) => STATUSES.find((status) => status.id === id).label;

export const SERVICES = SERVICE_IDS.map((id) => ({ id, label: home.id[`service-${id}`] }));
