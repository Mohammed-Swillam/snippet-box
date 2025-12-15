import { useState } from 'react';
import Icon from '@mdi/react';
import { mdiKeyboard } from '@mdi/js';

interface Shortcut {
    keys: string[];
    description: string;
}

const shortcuts: Shortcut[] = [
    { keys: ['Ctrl', 'K'], description: 'Focus search' },
    { keys: ['/'], description: 'Focus search (quick)' },
    { keys: ['Alt', 'N'], description: 'New snippet' },
    { keys: ['Ctrl', 'Shift', 'C'], description: 'Copy code (on snippet page)' },
];

export const KeyboardShortcutsHelp = (): JSX.Element => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="position-relative">
            <button
                className="btn btn-link nav-link p-1 d-flex align-items-center"
                onClick={() => setIsOpen(!isOpen)}
                title="Keyboard Shortcuts"
                aria-label="View keyboard shortcuts"
            >
                <Icon path={mdiKeyboard} size={0.9} />
            </button>

            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="position-fixed top-0 start-0 w-100 h-100"
                        style={{ zIndex: 1040 }}
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Dropdown */}
                    <div
                        className="position-absolute end-0 mt-2 bg-dark border border-secondary rounded shadow-lg"
                        style={{
                            zIndex: 1050,
                            minWidth: '280px',
                            animation: 'fadeIn 0.15s ease-out'
                        }}
                    >
                        <div className="p-3">
                            <h6 className="text-light mb-3 d-flex align-items-center">
                                <Icon path={mdiKeyboard} size={0.7} className="me-2" />
                                Keyboard Shortcuts
                            </h6>

                            <div className="d-flex flex-column gap-2">
                                {shortcuts.map((shortcut, idx) => (
                                    <div
                                        key={idx}
                                        className="d-flex justify-content-between align-items-center"
                                    >
                                        <span className="text-secondary small">{shortcut.description}</span>
                                        <div className="d-flex gap-1">
                                            {shortcut.keys.map((key, keyIdx) => (
                                                <kbd
                                                    key={keyIdx}
                                                    className="px-2 py-1 rounded text-light"
                                                    style={{
                                                        backgroundColor: 'rgba(255,255,255,0.15)',
                                                        border: '1px solid rgba(255,255,255,0.3)',
                                                        fontSize: '0.75rem',
                                                        fontFamily: 'inherit',
                                                        color: '#fff'
                                                    }}
                                                >
                                                    {key}
                                                </kbd>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}

            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};
