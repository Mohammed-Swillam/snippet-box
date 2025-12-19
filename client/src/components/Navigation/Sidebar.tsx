import { useContext, useEffect, useState, useRef, KeyboardEvent, useCallback } from 'react';
import Icon from '@mdi/react';
import { mdiFolder, mdiFolderOutline, mdiPlus, mdiChevronLeft, mdiChevronRight, mdiDrag } from '@mdi/js';
import { FoldersContext } from '../../store';
import { Folder } from '../../typescript/interfaces';
import { SortableFolderItem } from './SortableFolderItem';

// @dnd-kit imports
import {
    DndContext,
    DragOverlay,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragEndEvent,
    DragCancelEvent,
    Announcements,
    UniqueIdentifier
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

interface SidebarProps {
    isCollapsed?: boolean;
    onToggle?: () => void;
    width?: number;
    onWidthChange?: (width: number) => void;
}

export const Sidebar = ({ isCollapsed = false, onToggle, width = 250, onWidthChange }: SidebarProps): JSX.Element => {
    const {
        folders,
        selectedFolderId,
        uncategorizedCount,
        loading,
        getFolders,
        createFolder,
        updateFolder,
        deleteFolder,
        reorderFolders,
        selectFolder
    } = useContext(FoldersContext);

    const [isCreating, setIsCreating] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');
    const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
    const [isResizing, setIsResizing] = useState(false);
    const [contextMenuFolderId, setContextMenuFolderId] = useState<number | null>(null);

    const newFolderInputRef = useRef<HTMLInputElement>(null);
    const sidebarRef = useRef<HTMLElement>(null);

    // Configure sensors with activation constraints
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8, // 8px movement before drag starts
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Accessibility announcements
    const announcements: Announcements = {
        onDragStart({ active }) {
            const folder = folders.find(f => f.id === active.id);
            const index = folders.findIndex(f => f.id === active.id);
            return `Lifted ${folder?.name || 'folder'}, position ${index + 1} of ${folders.length}`;
        },
        onDragOver({ active, over }) {
            if (over) {
                const overIndex = folders.findIndex(f => f.id === over.id);
                return `Moved to position ${overIndex + 1} of ${folders.length}`;
            }
            return '';
        },
        onDragEnd({ active, over }) {
            if (over && active.id !== over.id) {
                const folder = folders.find(f => f.id === active.id);
                const newIndex = folders.findIndex(f => f.id === over.id);
                return `Dropped ${folder?.name || 'folder'} at position ${newIndex + 1}`;
            }
            return 'Dropped';
        },
        onDragCancel({ active }) {
            const folder = folders.find(f => f.id === active.id);
            return `Cancelled dragging ${folder?.name || 'folder'}`;
        },
    };

    useEffect(() => {
        getFolders();
    }, []);

    useEffect(() => {
        if (isCreating && newFolderInputRef.current) {
            newFolderInputRef.current.focus();
        }
    }, [isCreating]);

    // Resize handlers
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsResizing(true);
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizing) return;
            const newWidth = Math.max(180, Math.min(400, e.clientX));
            onWidthChange?.(newWidth);
        };

        const handleMouseUp = () => {
            setIsResizing(false);
        };

        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing, onWidthChange]);

    // Folder CRUD handlers
    const handleCreateFolder = () => {
        if (newFolderName.trim()) {
            createFolder(newFolderName.trim());
            setNewFolderName('');
            setIsCreating(false);
        }
    };

    const handleCreateKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleCreateFolder();
        } else if (e.key === 'Escape') {
            setIsCreating(false);
            setNewFolderName('');
        }
    };

    const handleEditKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && editingId) {
            updateFolder(editingId, editingName.trim());
            setEditingId(null);
        } else if (e.key === 'Escape') {
            setEditingId(null);
        }
    };

    const startEdit = (folder: Folder) => {
        setEditingId(folder.id);
        setEditingName(folder.name);
    };

    const handleDelete = (id: number) => {
        deleteFolder(id);
    };

    // Drag handlers
    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (over && active.id !== over.id) {
            const oldIndex = folders.findIndex(f => f.id === active.id);
            const newIndex = folders.findIndex(f => f.id === over.id);

            const newFolderIds = folders.map(f => f.id);
            newFolderIds.splice(oldIndex, 1);
            newFolderIds.splice(newIndex, 0, active.id as number);

            // Fire orderChanged callback (via reorderFolders)
            reorderFolders(newFolderIds);
        }
    };

    const handleDragCancel = (event: DragCancelEvent) => {
        setActiveId(null);
    };

    const activeFolder = activeId ? folders.find(f => f.id === activeId) : null;
    const totalSnippets = folders.reduce((sum, f) => sum + f.snippetCount, 0) + uncategorizedCount;

    // Collapsed view
    if (isCollapsed) {
        return (
            <aside
                className="sidebar bg-dark border-end border-secondary h-100 d-flex flex-column align-items-center py-3"
                style={{ width: '50px', minHeight: 'calc(100vh - 60px)', flexShrink: 0 }}
            >
                <button
                    className="btn btn-sm btn-outline-secondary p-1 d-flex align-items-center justify-content-center mb-3"
                    style={{ width: '32px', height: '32px' }}
                    onClick={onToggle}
                    title="Expand sidebar"
                >
                    <Icon path={mdiChevronRight} size={0.8} />
                </button>
                <Icon path={mdiFolder} size={1} className="text-secondary" title="Folders" />
            </aside>
        );
    }

    return (
        <aside
            ref={sidebarRef}
            className="sidebar bg-dark border-end border-secondary h-100 position-relative"
            style={{ width: `${width}px`, minHeight: 'calc(100vh - 60px)', flexShrink: 0 }}
        >
            {/* Resize Handle */}
            <div
                className="resize-handle position-absolute top-0 end-0 h-100"
                style={{
                    width: '4px',
                    cursor: 'col-resize',
                    backgroundColor: isResizing ? 'rgba(74, 222, 128, 0.5)' : 'transparent',
                    zIndex: 10
                }}
                onMouseDown={handleMouseDown}
            />

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center p-3 border-bottom border-secondary">
                <div className="d-flex align-items-center">
                    <button
                        className="btn btn-sm btn-outline-secondary p-1 d-flex align-items-center justify-content-center me-2"
                        style={{ width: '24px', height: '24px' }}
                        onClick={onToggle}
                        title="Collapse sidebar"
                    >
                        <Icon path={mdiChevronLeft} size={0.6} />
                    </button>
                    <span className="text-light fw-bold small text-uppercase">Folders</span>
                </div>
                <button
                    className="btn btn-sm btn-outline-success p-1 d-flex align-items-center justify-content-center"
                    style={{ width: '24px', height: '24px' }}
                    onClick={() => setIsCreating(true)}
                    title="Create folder"
                >
                    <Icon path={mdiPlus} size={0.6} />
                </button>
            </div>

            {/* Folder List */}
            <div className="p-2 folder-list" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 140px)' }}>
                {/* All Snippets */}
                <div
                    className={`d-flex align-items-center p-2 rounded cursor-pointer mb-1 ${selectedFolderId === null ? 'bg-success bg-opacity-25 text-success' : 'text-light hover-bg'
                        }`}
                    onClick={() => selectFolder(null)}
                    style={{ cursor: 'pointer' }}
                    role="button"
                    tabIndex={0}
                >
                    <Icon path={mdiFolder} size={0.8} className="me-2" />
                    <span className="flex-grow-1 small">All Snippets</span>
                    <span className="badge bg-secondary small">{totalSnippets}</span>
                </div>

                {/* Sortable Folders */}
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onDragCancel={handleDragCancel}
                    modifiers={[restrictToVerticalAxis]}
                    accessibility={{ announcements }}
                >
                    <SortableContext
                        items={folders.map(f => f.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {folders.map(folder => (
                            <SortableFolderItem
                                key={folder.id}
                                folder={folder}
                                isSelected={selectedFolderId === folder.id}
                                isEditing={editingId === folder.id}
                                editingName={editingName}
                                isContextMenuOpen={contextMenuFolderId === folder.id}
                                onSelect={() => selectFolder(folder.id)}
                                onEditNameChange={setEditingName}
                                onEditKeyDown={handleEditKeyDown}
                                onEditBlur={() => setEditingId(null)}
                                onStartEdit={() => startEdit(folder)}
                                onDelete={() => handleDelete(folder.id)}
                                onContextMenuToggle={setContextMenuFolderId}
                            />
                        ))}
                    </SortableContext>

                    {/* Drag Overlay - elevated dragging visual */}
                    <DragOverlay dropAnimation={{
                        duration: 200,
                        easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
                    }}>
                        {activeFolder ? (
                            <div
                                className="d-flex align-items-center p-2 rounded bg-dark text-light shadow-lg"
                                style={{
                                    transform: 'scale(1.02)',
                                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
                                    border: '1px solid rgba(74, 222, 128, 0.5)',
                                    opacity: 0.95,
                                    width: `${width - 20}px`
                                }}
                            >
                                <div className="me-1 text-success">
                                    <Icon path={mdiDrag} size={0.7} />
                                </div>
                                <Icon path={mdiFolderOutline} size={0.8} className="me-2" />
                                <span className="flex-grow-1 small text-truncate">{activeFolder.name}</span>
                                <span className="badge bg-secondary small">{activeFolder.snippetCount}</span>
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>

                {/* Uncategorized */}
                {uncategorizedCount > 0 && (
                    <div
                        className={`d-flex align-items-center p-2 rounded cursor-pointer mb-1 ${selectedFolderId === -1 ? 'bg-success bg-opacity-25 text-success' : 'text-secondary'
                            }`}
                        onClick={() => selectFolder(-1)}
                        style={{ cursor: 'pointer' }}
                        role="button"
                        tabIndex={0}
                    >
                        <Icon path={mdiFolderOutline} size={0.8} className="me-2" />
                        <span className="flex-grow-1 small">Uncategorized</span>
                        <span className="badge bg-secondary small">{uncategorizedCount}</span>
                    </div>
                )}

                {/* Create Folder Input */}
                {isCreating && (
                    <div className="d-flex align-items-center p-2 rounded bg-dark">
                        <Icon path={mdiFolderOutline} size={0.8} className="me-2 text-secondary" />
                        <input
                            ref={newFolderInputRef}
                            type="text"
                            className="form-control form-control-sm bg-dark text-light border-secondary"
                            placeholder="Folder name..."
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                            onKeyDown={handleCreateKeyDown}
                            onBlur={() => {
                                if (!newFolderName.trim()) {
                                    setIsCreating(false);
                                }
                            }}
                        />
                    </div>
                )}

                {loading && (
                    <div className="text-center p-3 text-secondary small">
                        Loading...
                    </div>
                )}
            </div>

            <style>{`
                .hover-bg:hover {
                    background-color: rgba(255, 255, 255, 0.05);
                }
                .drag-handle:hover {
                    color: var(--bs-success) !important;
                }
                .drag-handle:focus {
                    outline: 2px solid rgba(74, 222, 128, 0.5);
                    outline-offset: 2px;
                    border-radius: 4px;
                }
                .folder-row {
                    transition: transform 200ms ease, opacity 200ms ease;
                }
                .resize-handle:hover {
                    background-color: rgba(74, 222, 128, 0.3) !important;
                }
                .folder-list::-webkit-scrollbar {
                    width: 6px;
                }
                .folder-list::-webkit-scrollbar-track {
                    background: transparent;
                }
                .folder-list::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.2);
                    border-radius: 3px;
                }
                .folder-list::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.3);
                }
            `}</style>
        </aside>
    );
};
