import { useEffect, useCallback } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

interface KeyboardShortcutsOptions {
    onSearch?: () => void;
    onCopyCode?: () => void;
}

/**
 * Global keyboard shortcuts hook for Snippet Box
 * 
 * Shortcuts:
 * - Ctrl+K or / : Focus search bar
 * - Ctrl+N : Create new snippet
 * - Esc : Clear search / Go back
 * - Ctrl+Shift+C : Copy code (on snippet page)
 */
export const useKeyboardShortcuts = (options: KeyboardShortcutsOptions = {}) => {
    const history = useHistory();
    const location = useLocation();

    const isInputFocused = useCallback(() => {
        const activeElement = document.activeElement;
        if (!activeElement) return false;

        const tagName = activeElement.tagName.toLowerCase();
        return tagName === 'input' || tagName === 'textarea' ||
            activeElement.getAttribute('contenteditable') === 'true';
    }, []);

    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        const { key, ctrlKey, metaKey, shiftKey } = event;
        const modKey = ctrlKey || metaKey; // Support both Windows (Ctrl) and Mac (Cmd)

        // Ctrl+K or / : Focus search bar (go to home and focus)
        if ((modKey && key.toLowerCase() === 'k') || (key === '/' && !isInputFocused())) {
            event.preventDefault();

            // Navigate to home if not already there
            if (location.pathname !== '/') {
                history.push('/');
            }

            // Focus search input after a small delay to ensure navigation completed
            setTimeout(() => {
                const searchInput = document.querySelector('input[placeholder*="lang:"]') as HTMLInputElement;
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
            }, 50);
            return;
        }

        // Alt+N : Create new snippet
        if (event.altKey && key.toLowerCase() === 'n') {
            event.preventDefault();
            history.push('/editor');
            return;
        }

        // Ctrl+Shift+C : Copy code (only on snippet page)
        if (modKey && shiftKey && key.toLowerCase() === 'c') {
            if (location.pathname.startsWith('/snippet/') && options.onCopyCode) {
                event.preventDefault();
                options.onCopyCode();
                return;
            }
        }
    }, [history, location, isInputFocused, options]);

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleKeyDown]);
};

export default useKeyboardShortcuts;
