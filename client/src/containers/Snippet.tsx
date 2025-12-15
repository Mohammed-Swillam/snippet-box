import { Fragment, useContext, useEffect, useState, useCallback } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import copy from 'clipboard-copy';
import { SnippetCode } from '../components/Snippets/SnippetCode';
import { Layout, PageHeader, Card } from '../components/UI';
import { SnippetsContext } from '../store';
import { SnippetDetails } from '../components/Snippets/SnippetDetails';
import { SnippetDocs } from '../components/Snippets/SnippetDocs';
import { useKeyboardShortcuts } from '../hooks';

interface Params {
  id: string;
}

export const Snippet = (): JSX.Element => {
  const { currentSnippet, getSnippetById } = useContext(SnippetsContext);
  const { id } = useParams<Params>();
  const [showCopyFeedback, setShowCopyFeedback] = useState(false);

  // Get previous location
  const location = useLocation<{ from: string }>();
  const { from } = location.state || '/snippets';

  // Copy code handler for keyboard shortcut
  const handleCopyCode = useCallback(() => {
    if (currentSnippet?.code) {
      copy(currentSnippet.code);
      setShowCopyFeedback(true);
      setTimeout(() => setShowCopyFeedback(false), 2000);
    }
  }, [currentSnippet]);

  // Register keyboard shortcut for copying code
  useKeyboardShortcuts({
    onCopyCode: handleCopyCode
  });

  useEffect(() => {
    getSnippetById(+id);
  }, []);

  return (
    <Layout>
      {/* Copy feedback toast */}
      {showCopyFeedback && (
        <div
          className="position-fixed top-0 start-50 translate-middle-x mt-3 px-4 py-2 bg-success text-white rounded shadow-lg"
          style={{
            zIndex: 9999,
            animation: 'slideDown 0.2s ease-out'
          }}
        >
          ✓ Code copied to clipboard!
        </div>
      )}

      {!currentSnippet ? (
        <div className='col-12'>Loading...</div>
      ) : (
        <Fragment>
          <PageHeader title='' prevDest={from} />
          <div className='col-12 col-md-7 col-lg-8 mt-3'>
            <SnippetCode
              code={currentSnippet.code}
              language={currentSnippet.language}
            />
          </div>
          <div className='col-12 col-md-5 col-lg-4 mt-md-3'>
            <SnippetDetails snippet={currentSnippet} />
          </div>
          {currentSnippet.docs && (
            <div className='col-12'>
              <Card title='Snippet documentation'>
                <hr />
                <SnippetDocs markdown={currentSnippet.docs} />
              </Card>
            </div>
          )}
        </Fragment>
      )}

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </Layout>
  );
};
