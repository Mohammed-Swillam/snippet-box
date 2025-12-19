import { DataTypes, QueryInterface } from 'sequelize';
import { Logger } from '../../utils';

const { STRING, INTEGER } = DataTypes;
const logger = new Logger('migration[03]');

export const up = async (queryInterface: QueryInterface): Promise<void> => {
    // Create folders table
    await queryInterface.createTable('folders', {
        id: {
            type: INTEGER,
            allowNull: false,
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
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        }
    });

    // Add folderId column to snippets table
    await queryInterface.addColumn('snippets', 'folderId', {
        type: INTEGER,
        allowNull: true,
        defaultValue: null,
        references: {
            model: 'folders',
            key: 'id'
        },
        onDelete: 'SET NULL'
    });

    logger.log('Created folders table and added folderId to snippets');
};

export const down = async (queryInterface: QueryInterface): Promise<void> => {
    await queryInterface.removeColumn('snippets', 'folderId');
    await queryInterface.dropTable('folders');
};
