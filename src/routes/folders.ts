import { Router } from 'express';
import {
    createFolder,
    deleteFolder,
    getAllFolders,
    reorderFolders,
    updateFolder
} from '../controllers/folders';
import { requireBody } from '../middleware';

export const folderRouter = Router();

folderRouter
    .route('/')
    .post(requireBody('name'), createFolder)
    .get(getAllFolders);

folderRouter
    .route('/reorder')
    .put(requireBody('folderIds'), reorderFolders);

folderRouter
    .route('/:id')
    .put(updateFolder)
    .delete(deleteFolder);
