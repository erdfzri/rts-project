import { createRoot } from 'react-dom/client';
import '@fortawesome/fontawesome-free/css/fontawesome.min.css';
import '@fortawesome/fontawesome-free/css/solid.min.css';
import '@fortawesome/fontawesome-free/css/brands.min.css';
import './styles/admin.css';
import AdminApp from './admin/AdminApp';

createRoot(document.getElementById('root')).render(<AdminApp />);
