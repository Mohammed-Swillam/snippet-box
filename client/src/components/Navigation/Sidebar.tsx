import { useContext, useEffect, useState, useRef, KeyboardEvent } from 'react';
import Icon from '@mdi/react';
import { mdiFolder, mdiFolderOutline, mdiPlus, mdiDotsVertical, mdiPencil, mdiTrashCan, mdiDrag } from '@mdi/js';
import { FoldersContext } from '../../store';

export const Sidebar = (): JSX.Element => {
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
    const [contextMenuId, setContextMenuId] = useState<number | null>(null);
    const [draggedId, setDraggedId] = useState<number | null>(null);

    const newFolderInputRef = useRef<HTMLInputElement>(null);
    const editInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        getFolders();
    }, []);

    useEffect(() => {
        if (isCreating && newFolderInputRef.current) {
            newFolderInputRef.current.focus();
        }
    }, [isCreating]);

    useEffect(() => {
        if (editingId && editInputRef.current) {
            editInputRef.current.focus();
            editInputRef.current.select();
        }
    }, [editingId]);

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

    const startEdit = (folder: { id: number; name: string }) => {
        setEditingId(folder.id);
        setEditingName(folder.name);
        setContextMenuId(null);
    };

    const handleDelete = (id: number) => {
        setContextMenuId(null);
        deleteFolder(id);
    };

    const handleDragStart = (e: React.DragEvent, id: number) => {
        setDraggedId(id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent, targetId: number) => {
        e.preventDefault();
        if (draggedId && draggedId !== targetId) {
            const folderIds = folders.map(f => f.id);
            const draggedIndex = folderIds.indexOf(draggedId);
            const targetIndex = folderIds.indexOf(targetId);

            folderIds.splice(draggedIndex, 1);
            folderIds.splice(targetIndex, 0, draggedId);

            reorderFolders(folderIds);
        }
        setDraggedId(null);
    };

    const totalSnippets = folders.reduce((sum, f) => sum + f.snippetCount, 0) + uncategorizedCount;

    return (
        <aside
            className="sidebar bg-dark border-end border-secondary h-100"
            style={{ width: '250px', minHeight: 'calc(100vh - 60px)' }}
        >
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center p-3 border-bottom border-secondary">
                <span className="text-light fw-bold small text-uppercase">Folders</span>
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
            <div className="p-2">
                {/* All Snippets */}
                <div
                    className={`d-flex align-items-center p-2 rounded cursor-pointer mb-1 ${selectedFolderId === null ? 'bg-success bg-opacity-25 text-success' : 'text-light hover-bg'
                        }`}
                    onClick={() => selectFolder(null)}
                    style={{ cursor: 'pointer' }}
                >
                    <Icon path={mdiFolder} size={0.8} className="me-2" />
                    <span className="flex-grow-1 small">All Snippets</span>
                    <span className="badge bg-secondary small">{totalSnippets}</span>
                </div>

                {/* Folders */}
                {folders.map(folder => (
                    <div
                        key={folder.id}
                        className={`d-flex align-items-center p-2 rounded mb-1 ${selectedFolderId === folder.id ? 'bg-success bg-opacity-25 text-success' : 'text-light'
                            } ${draggedId === folder.id ? 'opacity-50' : ''}`}
                        onClick={() => selectFolder(folder.id)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, folder.id)}
                        style={{ cursor: 'pointer', position: 'relative' }}
                    >
                        {/* Drag Handle */}
                        <div
                            draggable
                            onDragStart={(e) => handleDragStart(e, folder.id)}
                            className="drag-handle me-1 text-secondary"
                            style={{ cursor: 'grab' }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Icon path={mdiDrag} size={0.7} />
                        </div>

                        <Icon path={mdiFolderOutline} size={0.8} className="me-2" />

                        {editingId === folder.id ? (
                            <input
                                ref={editInputRef}
                                type="text"
                                className="form-control form-control-sm bg-dark text-light border-secondary"
                                value={editingName}
                                onChange={(e) => setEditingName(e.target.value)}
                                onKeyDown={handleEditKeyDown}
                                onBlur={() => setEditingId(null)}
                                onClick={(e) => e.stopPropagation()}
                            />
                        ) : (
                            <>
                                <span className="flex-grow-1 small text-truncate">{folder.name}</span>
                                <span className="badge bg-secondary small me-1">{folder.snippetCount}</span>

                                {/* Context Menu Button */}
                                <button
                                    className="btn btn-sm p-0 text-secondary border-0"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setContextMenuId(contextMenuId === folder.id ? null : folder.id);
                                    }}
                                >
                                    <Icon path={mdiDotsVertical} size={0.6} />
                                </button>

                                {/* Context Menu */}
                                {contextMenuId === folder.id && (
                                    <div
                                        className="position-absolute bg-dark border border-secondary rounded shadow-lg"
                                        style={{ top: '100%', right: 0, zIndex: 1000, minWidth: '120px' }}
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            className="btn btn-sm w-100 d-flex align-items-center text-light px-3 py-2 border-0"
                                            onClick={() => startEdit(folder)}
                                        >
                                            <Icon path={mdiPencil} size={0.6} className="me-2" />
                                            Rename
                                        </button>
                                        <button
                                            className="btn btn-sm w-100 d-flex align-items-center text-danger px-3 py-2 border-0"
                                            onClick={() => handleDelete(folder.id)}
                                        >
                                            <Icon path={mdiTrashCan} size={0.6} className="me-2" />
                                            Delete
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                ))}

                {/* Uncategorized */}
                {uncategorizedCount > 0 && (
                    <div
                        className={`d-flex align-items-center p-2 rounded cursor-pointer mb-1 ${selectedFolderId === -1 ? 'bg-success bg-opacity-25 text-success' : 'text-secondary'
                            }`}
                        onClick={() => selectFolder(-1)}
                        style={{ cursor: 'pointer' }}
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
          color: var(--bs-light) !important;
        }
      `}</style>
        </aside>
    );
};
