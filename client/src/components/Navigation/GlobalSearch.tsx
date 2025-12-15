import { useRef, useEffect, KeyboardEvent, useContext, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import Icon from '@mdi/react';
import { mdiMagnify, mdiClose } from '@mdi/js';
import { SnippetsContext } from '../../store';
import { searchParser } from '../../utils';

export const GlobalSearch = (): JSX.Element => {
    const { searchSnippets } = useContext(SnippetsContext);
    const inputRef = useRef<HTMLInputElement>(null);
    const history = useHistory();
    const location = useLocation();
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    // Focus effect for global shortcut
    useEffect(() => {
        // Check if we need to auto-focus (e.g. after Ctrl+K navigation)
        // We can use a custom event or check state if needed, but for now
        // the global hook finds the input by placeholder.
        // Let's ensure this input has the expected placeholder or ID.
    }, []);

    const handleSearch = (forceNavigate = false) => {
        const parsedQuery = searchParser(query);
        searchSnippets(parsedQuery);

        // Navigate to home if not already there
        if (forceNavigate || location.pathname !== '/') {
            history.push('/');
        }
    };

    const onKeyUp = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSearch(true);
            inputRef.current?.blur();
        } else if (e.key === 'Escape') {
            setQuery('');
            inputRef.current?.blur();
            // If we are on home effectively clearing search, re-fetch all
            if (location.pathname === '/') {
                searchSnippets(searchParser(''));
            }
        }
    };

    const clearSearch = () => {
        setQuery('');
        inputRef.current?.focus();
        if (location.pathname === '/') {
            searchSnippets(searchParser(''));
        }
    };

    return (
        <div
            className={`position-relative transition-all ${isFocused ? 'flex-grow-1' : ''}`}
            style={{ maxWidth: '600px', minWidth: '200px', transition: 'all 0.3s ease' }}
        >
            <div className="input-group">
                <span
                    className="input-group-text bg-dark border-secondary text-secondary"
                    style={{ borderRight: 'none' }}
                >
                    <Icon path={mdiMagnify} size={0.9} />
                </span>

                <input
                    ref={inputRef}
                    type="text"
                    className="form-control bg-dark border-secondary text-light shadow-none"
                    placeholder="Search snippets... ( / )"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    onKeyUp={onKeyUp}
                    style={{ borderLeft: 'none', borderRight: 'none' }}
                    id="global-search-input"
                />

                {query && (
                    <button
                        className="btn btn-outline-secondary bg-dark border-secondary text-secondary border-start-0"
                        type="button"
                        onClick={clearSearch}
                        style={{ borderLeft: 'none' }}
                    >
                        <Icon path={mdiClose} size={0.7} />
                    </button>
                )}

                {!query && (
                    <span
                        className="input-group-text bg-dark border-secondary text-muted small"
                        style={{ borderLeft: 'none', fontSize: '0.8rem' }}
                    >
                        <kbd className="bg-secondary text-light border-0 px-1" style={{ fontSize: '0.7em' }}>/</kbd>
                    </span>
                )}
            </div>
        </div>
    );
};
