import { Request, Response, NextFunction } from 'express';
import { asyncWrapper } from '../middleware';
import { FolderModel, SnippetModel } from '../models';
import { ErrorResponse } from '../utils';
import { sequelize } from '../db';
import { QueryTypes } from 'sequelize';

/**
 * @description Get all folders with snippet counts
 * @route /api/folders
 * @request GET
 */
export const getAllFolders = asyncWrapper(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const folders = await FolderModel.findAll({
            order: [['order', 'ASC']],
            raw: true
        });

        // Get snippet counts for each folder
        const folderCounts = await sequelize.query(
            `SELECT folderId, COUNT(*) as count FROM snippets WHERE folderId IS NOT NULL GROUP BY folderId`,
            { type: QueryTypes.SELECT }
        ) as { folderId: number; count: number }[];

        // Get count of uncategorized snippets
        const uncategorized = await SnippetModel.count({
            where: { folderId: null }
        });

        // Map counts to folders
        const foldersWithCounts = folders.map(folder => {
            const countData = folderCounts.find(c => c.folderId === folder.id);
            return {
                ...folder,
                snippetCount: countData ? countData.count : 0
            };
        });

        res.status(200).json({
            data: foldersWithCounts,
            uncategorizedCount: uncategorized
        });
    }
);

/**
 * @description Create new folder
 * @route /api/folders
 * @request POST
 */
export const createFolder = asyncWrapper(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const { name } = req.body;

        // Get max order to place new folder at end
        const maxOrder = await FolderModel.max('order') as number || 0;

        const folder = await FolderModel.create({
            name,
            order: maxOrder + 1
        });

        res.status(201).json({
            data: folder.get({ plain: true })
        });
    }
);

/**
 * @description Update folder (rename or reorder)
 * @route /api/folders/:id
 * @request PUT
 */
export const updateFolder = asyncWrapper(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const folder = await FolderModel.findOne({
            where: { id: req.params.id }
        });

        if (!folder) {
            return next(
                new ErrorResponse(404, `Folder with id of ${req.params.id} was not found`)
            );
        }

        await folder.update(req.body);

        res.status(200).json({
            data: folder.get({ plain: true })
        });
    }
);

/**
 * @description Delete folder (moves snippets to uncategorized)
 * @route /api/folders/:id
 * @request DELETE
 */
export const deleteFolder = asyncWrapper(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const folder = await FolderModel.findOne({
            where: { id: req.params.id }
        });

        if (!folder) {
            return next(
                new ErrorResponse(404, `Folder with id of ${req.params.id} was not found`)
            );
        }

        // Move all snippets in this folder to uncategorized (folderId = null)
        await SnippetModel.update(
            { folderId: null },
            { where: { folderId: req.params.id } }
        );

        await folder.destroy();

        res.status(200).json({
            data: {}
        });
    }
);

/**
 * @description Reorder folders
 * @route /api/folders/reorder
 * @request PUT
 */
export const reorderFolders = asyncWrapper(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const { folderIds } = req.body as { folderIds: number[] };

        // Update order for each folder based on array position
        const updates = folderIds.map((id, index) =>
            FolderModel.update({ order: index }, { where: { id } })
        );

        await Promise.all(updates);

        res.status(200).json({
            data: { success: true }
        });
    }
);
