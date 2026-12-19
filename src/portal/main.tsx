import { createRoot } from 'react-dom/client';
import PortalApp from './PortalApp';
import { registerPortalWebMcpTools } from './webmcp';
import '../index.css';

registerPortalWebMcpTools();
createRoot(document.getElementById('root')!).render(<PortalApp />);
