export interface Folder {
    id: number;
    name: string;
    order: number;
    snippetCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface FoldersResponse {
    data: Folder[];
    uncategorizedCount: number;
}

export interface FolderContext {
    folders: Folder[];
    selectedFolderId: number | null;
    uncategorizedCount: number;
    loading: boolean;
    getFolders: () => void;
    createFolder: (name: string) => void;
    updateFolder: (id: number, name: string) => void;
    deleteFolder: (id: number) => void;
    reorderFolders: (folderIds: number[]) => void;
    selectFolder: (id: number | null) => void;
}
