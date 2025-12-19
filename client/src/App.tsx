import { BrowserRouter, Switch, Route } from 'react-router-dom';
import { Navbar } from './components/Navigation/Navbar';
import { Sidebar } from './components/Navigation/Sidebar';
import { Editor, Home, Snippet, Snippets } from './containers';
import { SnippetsContextProvider, FoldersContextProvider } from './store';
import { useKeyboardShortcuts } from './hooks';

// Wrapper component to use hooks inside BrowserRouter context
const AppContent = () => {
  useKeyboardShortcuts();

  return (
    <div className="d-flex flex-column vh-100">
      <Navbar />
      <div className="d-flex flex-grow-1 overflow-hidden">
        <Sidebar />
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
