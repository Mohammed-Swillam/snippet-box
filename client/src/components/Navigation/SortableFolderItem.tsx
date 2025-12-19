import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Icon from '@mdi/react';
import { mdiFolderOutline, mdiDotsVertical, mdiPencil, mdiTrashCan, mdiDrag } from '@mdi/js';
import { KeyboardEvent, useRef, useState, useEffect } from 'react';
import { Folder } from '../../typescript/interfaces';

interface SortableFolderItemProps {
    folder: Folder;
    isSelected: boolean;
    isEditing: boolean;
    editingName: string;
    onSelect: () => void;
    onEditNameChange: (name: string) => void;
    onEditKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
    onEditBlur: () => void;
    onStartEdit: () => void;
    onDelete: () => void;
}

export const SortableFolderItem = ({
    folder,
    isSelected,
    isEditing,
    editingName,
    onSelect,
    onEditNameChange,
    onEditKeyDown,
    onEditBlur,
    onStartEdit,
    onDelete
}: SortableFolderItemProps): JSX.Element => {
    const [contextMenuOpen, setContextMenuOpen] = useState(false);
    const editInputRef = useRef<HTMLInputElement>(null);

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

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        cursor: 'pointer',
        position: 'relative' as const,
        zIndex: isDragging ? 1 : 0
    };

    return (
        <div
            ref={setNodeRef}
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
                        className="btn btn-sm p-0 text-secondary border-0"
                        onClick={(e) => {
                            e.stopPropagation();
                            setContextMenuOpen(!contextMenuOpen);
                        }}
                        aria-label={`Actions for ${folder.name}`}
                    >
                        <Icon path={mdiDotsVertical} size={0.6} />
                    </button>

                    {/* Context Menu */}
                    {contextMenuOpen && (
                        <div
                            className="position-absolute bg-dark border border-secondary rounded shadow-lg"
                            style={{ top: '100%', right: 0, zIndex: 1000, minWidth: '120px' }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="btn btn-sm w-100 d-flex align-items-center text-light px-3 py-2 border-0"
                                onClick={() => {
                                    setContextMenuOpen(false);
                                    onStartEdit();
                                }}
                            >
                                <Icon path={mdiPencil} size={0.6} className="me-2" />
                                Rename
                            </button>
                            <button
                                className="btn btn-sm w-100 d-flex align-items-center text-danger px-3 py-2 border-0"
                                onClick={() => {
                                    setContextMenuOpen(false);
                                    onDelete();
                                }}
                            >
                                <Icon path={mdiTrashCan} size={0.6} className="me-2" />
                                Delete
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};
