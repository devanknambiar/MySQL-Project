import { BarChart3, BriefcaseBusiness, CheckSquare2, LayoutDashboard, Users, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/projects', label: 'Projects', icon: BriefcaseBusiness },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare2 },
  { to: '/reports', label: 'Reports', icon: BarChart3 }
];

export default function Sidebar({ open, onNavigate }) {
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand-row">
        <div className="brand-mark">O</div>
        <div><strong>orbit</strong><span>WORKSPACE</span></div>
        <button className="icon-button sidebar-close" onClick={onNavigate} aria-label="Close navigation"><X size={18} /></button>
      </div>
      <p className="nav-heading">WORKSPACE</p>
      <nav className="side-nav">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="avatar avatar-small">PM</div>
        <div><strong>Workspace Admin</strong><span>Project manager</span></div>
      </div>
    </aside>
  );
}
