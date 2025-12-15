import { BrowserRouter, Switch, Route } from 'react-router-dom';
import { Navbar } from './components/Navigation/Navbar';
import { Editor, Home, Snippet, Snippets } from './containers';
import { SnippetsContextProvider } from './store';
import { useKeyboardShortcuts } from './hooks';

// Wrapper component to use hooks inside BrowserRouter context
const AppContent = () => {
  useKeyboardShortcuts();

  return (
    <>
      <Navbar />
      <Switch>
        <Route exact path='/' component={Home} />
        <Route path='/snippets' component={Snippets} />
        <Route path='/snippet/:id' component={Snippet} />
        <Route path='/editor/:id?' component={Editor} />
      </Switch>
    </>
  );
};

export const App = () => {
  return (
    <BrowserRouter>
      <SnippetsContextProvider>
        <AppContent />
      </SnippetsContextProvider>
    </BrowserRouter>
  );
};
