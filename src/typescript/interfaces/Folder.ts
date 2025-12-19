import { Model } from '.';
import { Optional } from 'sequelize';

export interface Folder extends Model {
    name: string;
    order: number;
}

export interface FolderCreationAttributes
    extends Optional<Folder, 'id' | 'createdAt' | 'updatedAt' | 'order'> { }
