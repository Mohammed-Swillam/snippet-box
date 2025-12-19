import { useState } from 'react';
import { BrowserRouter, Switch, Route } from 'react-router-dom';
import { Navbar } from './components/Navigation/Navbar';
import { Sidebar } from './components/Navigation/Sidebar';
import { Editor, Home, Snippet, Snippets } from './containers';
import { SnippetsContextProvider, FoldersContextProvider } from './store';
import { useKeyboardShortcuts } from './hooks';

// Wrapper component to use hooks inside BrowserRouter context
const AppContent = () => {
  useKeyboardShortcuts();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(250);

  const handleToggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="d-flex flex-column vh-100">
      <Navbar />
      <div className="d-flex flex-grow-1 overflow-hidden">
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggle={handleToggleSidebar}
          width={sidebarWidth}
          onWidthChange={setSidebarWidth}
        />
        <main className="flex-grow-1 overflow-auto">
          <Switch>
            <Route exact path='/' component={Home} />
            <Route path='/snippets' component={Snippets} />
            <Route path='/snippet/:id' component={Snippet} />
            <Route path='/editor/:id?' component={Editor} />
          </Switch>
        </main>
      </div>
    </div>
  );
};

export const App = () => {
  return (
    <BrowserRouter>
      <SnippetsContextProvider>
        <FoldersContextProvider>
          <AppContent />
        </FoldersContextProvider>
      </SnippetsContextProvider>
    </BrowserRouter>
  );
};
