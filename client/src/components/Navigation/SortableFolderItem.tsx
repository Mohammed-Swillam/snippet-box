import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Icon from '@mdi/react';
import { mdiFolderOutline, mdiDotsVertical, mdiPencil, mdiTrashCan, mdiDrag } from '@mdi/js';
import { KeyboardEvent, useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Folder } from '../../typescript/interfaces';

interface SortableFolderItemProps {
    folder: Folder;
    isSelected: boolean;
    isEditing: boolean;
    editingName: string;
    isContextMenuOpen: boolean;
    onSelect: () => void;
    onEditNameChange: (name: string) => void;
    onEditKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
    onEditBlur: () => void;
    onStartEdit: () => void;
    onDelete: () => void;
    onContextMenuToggle: (folderId: number | null) => void;
}

interface MenuPosition {
    top: number;
    left: number;
    openUpward: boolean;
}

export const SortableFolderItem = ({
    folder,
    isSelected,
    isEditing,
    editingName,
    isContextMenuOpen,
    onSelect,
    onEditNameChange,
    onEditKeyDown,
    onEditBlur,
    onStartEdit,
    onDelete,
    onContextMenuToggle
}: SortableFolderItemProps): JSX.Element => {
    const editInputRef = useRef<HTMLInputElement>(null);
    const rowRef = useRef<HTMLDivElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const [menuPos, setMenuPos] = useState<MenuPosition>({ top: 0, left: 0, openUpward: false });

    const {
        attributes,
        listeners,
        setNodeRef,
        setActivatorNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({
        id: folder.id,
        transition: {
            duration: 200,
            easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
        }
    });

    useEffect(() => {
        if (isEditing && editInputRef.current) {
            editInputRef.current.focus();
            editInputRef.current.select();
        }
    }, [isEditing]);

    // Calculate menu position when opened
    useEffect(() => {
        if (isContextMenuOpen && menuButtonRef.current) {
            const rect = menuButtonRef.current.getBoundingClientRect();
            const menuHeight = 80;
            const spaceBelow = window.innerHeight - rect.bottom;
            const openUpward = spaceBelow < menuHeight;

            setMenuPos({
                top: openUpward ? rect.top - menuHeight : rect.bottom + 4,
                left: rect.right - 130, // Menu width is 130px, align to right edge
                openUpward
            });
        }
    }, [isContextMenuOpen]);

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        cursor: 'pointer',
        position: 'relative' as const,
        zIndex: isDragging ? 1 : 0
    };

    // Set both refs on the same element
    const setRefs = (node: HTMLDivElement | null) => {
        setNodeRef(node);
        (rowRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
    };

    return (
        <div
            ref={setRefs}
            style={style}
            className={`folder-row d-flex align-items-center p-2 rounded mb-1 ${isSelected ? 'bg-success bg-opacity-25 text-success' : 'text-light'
                } ${isDragging ? 'shadow-lg' : ''}`}
            onClick={onSelect}
            {...attributes}
        >
            {/* Drag Handle - only this initiates drag */}
            <button
                ref={setActivatorNodeRef}
                {...listeners}
                className="drag-handle btn btn-sm p-0 me-1 text-secondary border-0 d-flex align-items-center"
                style={{
                    cursor: isDragging ? 'grabbing' : 'grab',
                    touchAction: 'none'
                }}
                onClick={(e) => e.stopPropagation()}
                aria-label={`Drag to reorder ${folder.name}`}
                tabIndex={0}
            >
                <Icon path={mdiDrag} size={0.7} />
            </button>

            <Icon path={mdiFolderOutline} size={0.8} className="me-2" />

            {isEditing ? (
                <input
                    ref={editInputRef}
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={editingName}
                    onChange={(e) => onEditNameChange(e.target.value)}
                    onKeyDown={onEditKeyDown}
                    onBlur={onEditBlur}
                    onClick={(e) => e.stopPropagation()}
                />
            ) : (
                <>
                    <span className="flex-grow-1 small text-truncate">{folder.name}</span>
                    <span className="badge bg-secondary small me-1">{folder.snippetCount}</span>

                    {/* Context Menu Button */}
                    <button
                        ref={menuButtonRef}
                        className="btn btn-sm p-0 text-secondary border-0"
                        onClick={(e) => {
                            e.stopPropagation();
                            onContextMenuToggle(isContextMenuOpen ? null : folder.id);
                        }}
                        aria-label={`Actions for ${folder.name}`}
                    >
                        <Icon path={mdiDotsVertical} size={0.6} />
                    </button>

                    {/* Context Menu - rendered in portal to avoid clipping */}
                    {isContextMenuOpen && createPortal(
                        <>
                            {/* Backdrop to close menu when clicking outside */}
                            <div
                                className="position-fixed top-0 start-0 w-100 h-100"
                                style={{ zIndex: 9998 }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onContextMenuToggle(null);
                                }}
                            />
                            <div
                                className="rounded shadow-lg"
                                style={{
                                    position: 'fixed',
                                    top: menuPos.top,
                                    left: menuPos.left,
                                    zIndex: 9999,
                                    width: '130px',
                                    backgroundColor: '#1a1a2e',
                                    border: 'none',
                                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
                                    overflow: 'hidden'
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    className="btn btn-sm w-100 d-flex align-items-center text-light px-3 py-2 border-0"
                                    style={{ backgroundColor: 'transparent' }}
                                    onClick={() => {
                                        onContextMenuToggle(null);
                                        onStartEdit();
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <Icon path={mdiPencil} size={0.6} className="me-2" />
                                    Rename
                                </button>
                                <button
                                    className="btn btn-sm w-100 d-flex align-items-center text-danger px-3 py-2 border-0"
                                    style={{ backgroundColor: 'transparent' }}
                                    onClick={() => {
                                        onContextMenuToggle(null);
                                        onDelete();
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2a2a4e'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <Icon path={mdiTrashCan} size={0.6} className="me-2" />
                                    Delete
                                </button>
                            </div>
                        </>,
                        document.body
                    )}
                </>
            )}
        </div>
    );
};
