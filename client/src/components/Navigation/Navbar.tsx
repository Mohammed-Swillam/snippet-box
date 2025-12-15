import { NavLink } from 'react-router-dom';
import { Route } from '../../typescript/interfaces';
import { KeyboardShortcutsHelp } from '../UI';
import { GlobalSearch } from './GlobalSearch';
import routesData from './routes.json';

export const Navbar = (): JSX.Element => {
  const routes = routesData.routes as Route[];

  return (
    <nav className='navbar navbar-dark bg-dark navbar-expand border-bottom border-secondary mb-3'>
      <div className='container-fluid'>
        {/* Navigation Links */}
        <ul className='navbar-nav me-auto mb-2 mb-lg-0 align-items-center'>
          {routes.map(({ name, dest }, idx) => (
            <li className='nav-item' key={idx}>
              <NavLink exact to={dest} className='nav-link px-3'>
                {name}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Center/Right - Global Search */}
        <div className='d-flex align-items-center gap-3 w-100 justify-content-end' style={{ maxWidth: '600px' }}>
          <div className="flex-grow-1">
            <GlobalSearch />
          </div>

          {/* Keyboard shortcuts help */}
          <KeyboardShortcutsHelp />
        </div>
      </div>
    </nav>
  );
};
