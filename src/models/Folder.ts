import { Model, DataTypes } from 'sequelize';
import { sequelize } from '../db';
import { Folder, FolderCreationAttributes } from '../typescript/interfaces';

const { INTEGER, STRING, DATE } = DataTypes;

export interface FolderInstance
    extends Model<Folder, FolderCreationAttributes>,
    Folder { }

export const FolderModel = sequelize.define<FolderInstance>(
    'Folder',
    {
        id: {
            type: INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: STRING,
            allowNull: false
        },
        order: {
            type: INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        createdAt: {
            type: DATE
        },
        updatedAt: {
            type: DATE
        }
    },
    {
        tableName: 'folders'
    }
);
