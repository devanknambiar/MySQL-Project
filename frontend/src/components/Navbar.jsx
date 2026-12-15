import { CalendarDays, Menu, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const titles = {
  '/': 'Dashboard', '/employees': 'Employees', '/projects': 'Projects', '/tasks': 'Tasks', '/reports': 'Reports'
};

export default function Navbar({ onMenu }) {
  const { pathname } = useLocation();
  const title = pathname.includes('/employees/') ? 'Employee details' : pathname.includes('/projects/') ? 'Project details' : titles[pathname] || 'Workspace';
  const today = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
  return (
    <header className="topbar">
      <div className="topbar-title">
        <button className="icon-button menu-button" onClick={onMenu} aria-label="Open navigation"><Menu size={20} /></button>
        <span className="breadcrumb-muted">Workspace</span><span className="breadcrumb-separator">/</span><strong>{title}</strong>
      </div>
      <div className="topbar-actions">
        <label className="search-box"><Search size={16} /><input aria-label="Search" placeholder="Search..." onKeyDown={(event) => {
          if (event.key === 'Enter' && event.currentTarget.value.trim()) window.location.href = `/tasks?search=${encodeURIComponent(event.currentTarget.value.trim())}`;
        }} /></label>
        <div className="date-chip"><CalendarDays size={15} /><span>{today}</span></div>
        <div className="avatar">WA</div>
      </div>
    </header>
  );
}
