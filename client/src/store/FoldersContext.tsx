import { useState, createContext, ReactNode } from 'react';
import axios from 'axios';
import { Folder, FolderContext, FoldersResponse } from '../typescript/interfaces';

export const FoldersContext = createContext<FolderContext>({
    folders: [],
    selectedFolderId: null,
    uncategorizedCount: 0,
    loading: false,
    getFolders: () => { },
    createFolder: () => { },
    updateFolder: () => { },
    deleteFolder: () => { },
    reorderFolders: () => { },
    selectFolder: () => { }
});

interface Props {
    children: ReactNode;
}

export const FoldersContextProvider = (props: Props): JSX.Element => {
    const [folders, setFolders] = useState<Folder[]>([]);
    const [selectedFolderId, setSelectedFolderId] = useState<number | null>(null);
    const [uncategorizedCount, setUncategorizedCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const getFolders = (): void => {
        setLoading(true);
        axios
            .get<FoldersResponse>('/api/folders')
            .then(res => {
                setFolders(res.data.data);
                setUncategorizedCount(res.data.uncategorizedCount);
            })
            .catch(err => console.error('Failed to fetch folders:', err))
            .finally(() => setLoading(false));
    };

    const createFolder = (name: string): void => {
        axios
            .post<{ data: Folder }>('/api/folders', { name })
            .then(res => {
                setFolders([...folders, { ...res.data.data, snippetCount: 0 }]);
            })
            .catch(err => console.error('Failed to create folder:', err));
    };

    const updateFolder = (id: number, name: string): void => {
        axios
            .put<{ data: Folder }>(`/api/folders/${id}`, { name })
            .then(res => {
                setFolders(folders.map(f => f.id === id ? { ...f, name: res.data.data.name } : f));
            })
            .catch(err => console.error('Failed to update folder:', err));
    };

    const deleteFolder = (id: number): void => {
        if (window.confirm('Delete this folder? Snippets will be moved to Uncategorized.')) {
            axios
                .delete(`/api/folders/${id}`)
                .then(() => {
                    setFolders(folders.filter(f => f.id !== id));
                    if (selectedFolderId === id) {
                        setSelectedFolderId(null);
                    }
                    // Refresh to update uncategorized count
                    getFolders();
                })
                .catch(err => console.error('Failed to delete folder:', err));
        }
    };

    const reorderFolders = (folderIds: number[]): void => {
        // Optimistically update UI
        const reorderedFolders = folderIds.map((id, index) => {
            const folder = folders.find(f => f.id === id);
            return folder ? { ...folder, order: index } : null;
        }).filter(Boolean) as Folder[];

        setFolders(reorderedFolders);

        axios
            .put('/api/folders/reorder', { folderIds })
            .catch(err => {
                console.error('Failed to reorder folders:', err);
                getFolders(); // Revert on error
            });
    };

    const selectFolder = (id: number | null): void => {
        setSelectedFolderId(id);
    };

    const context: FolderContext = {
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
    };

    return (
        <FoldersContext.Provider value={context}>
            {props.children}
        </FoldersContext.Provider>
    );
};
