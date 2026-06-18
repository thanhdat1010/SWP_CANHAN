import { NavLink } from 'react-router-dom';

function Sidebar() {
  return (
    <aside className="app-sidebar">
      <nav>
        <ul>
          <li>
            <NavLink to="/dashboard" end>
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/dashboard/search-rooms">
              Rooms
            </NavLink>
          </li>
          <li>
            <NavLink to="/dashboard/reservations">
              Reservations
            </NavLink>
          </li>
          <li>
            <NavLink to="/dashboard/services">
              Services
            </NavLink>
          </li>
          <li>
            <NavLink to="/dashboard/billing">
              Billing
            </NavLink>
          </li>
          <li>
            <NavLink to="/profile">
              Profile
            </NavLink>
          </li>
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;
