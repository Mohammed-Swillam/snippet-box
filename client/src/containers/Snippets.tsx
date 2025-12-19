import { useEffect, useContext, useState, Fragment, useMemo } from 'react';
import { SnippetsContext, FoldersContext } from '../store';
import { SnippetGrid } from '../components/Snippets/SnippetGrid';
import { Button, Card, EmptyState, Layout } from '../components/UI';
import { Snippet } from '../typescript/interfaces';

export const Snippets = (): JSX.Element => {
  const { snippets, tagCount, getSnippets, countTags } =
    useContext(SnippetsContext);
  const { selectedFolderId } = useContext(FoldersContext);

  const [filter, setFilter] = useState<string | null>(null);

  useEffect(() => {
    getSnippets();
    countTags();
  }, []);

  // Filter snippets by selected folder first, then by tag
  const filteredSnippets = useMemo(() => {
    let result = [...snippets];

    // Apply folder filter
    if (selectedFolderId !== null) {
      if (selectedFolderId === -1) {
        // Uncategorized: snippets without a folder
        result = result.filter(s => !s.folderId);
      } else {
        // Specific folder
        result = result.filter(s => s.folderId === selectedFolderId);
      }
    }

    // Apply tag filter
    if (filter) {
      result = result.filter(s => s.tags.includes(filter));
    }

    return result;
  }, [snippets, selectedFolderId, filter]);

  const filterHandler = (tag: string) => {
    setFilter(tag);
  };

  const clearFilterHandler = () => {
    setFilter(null);
  };

  return (
    <Layout>
      {snippets.length === 0 ? (
        <EmptyState />
      ) : (
        <Fragment>
          <div className='col-12 col-md-4 col-lg-3'>
            <Card>
              <h5 className='card-title'>All snippets</h5>
              <div className='mb-3 d-flex justify-content-between'>
                <span>Total</span>
                <span>{snippets.length}</span>
              </div>
              <hr />

              <h5 className='card-title'>Filter by tags</h5>
              <Fragment>
                {tagCount.map((tag, idx) => {
                  const isActiveFilter = filter === tag.name;

                  return (
                    <div
                      key={idx}
                      className={`d-flex justify-content-between cursor-pointer ${isActiveFilter && 'text-success'
                        }`}
                      onClick={() => filterHandler(tag.name)}
                    >
                      <span>{tag.name}</span>
                      <span>{tag.count}</span>
                    </div>
                  );
                })}
              </Fragment>
              <div className='d-grid mt-3'>
                <Button
                  text='Clear filters'
                  color='secondary'
                  small
                  outline
                  handler={clearFilterHandler}
                />
              </div>
            </Card>
          </div>
          <div className='col-12 col-md-8 col-lg-9'>
            <SnippetGrid snippets={filteredSnippets} />
          </div>
        </Fragment>
      )}
    </Layout>
  );
};
