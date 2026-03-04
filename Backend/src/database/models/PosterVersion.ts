import { Model, DataTypes } from 'sequelize';
import sequelize from '../db';
import { PosterVersion as PosterVersionType, LayoutJSON } from '../../types';
import Poster from './Poster';

class PosterVersion extends Model<PosterVersionType> implements PosterVersionType {
    public id!: string;
    public posterId!: string;
    public versionNumber!: number;
    public layoutJson!: LayoutJSON;
    public changesDescription?: string;
    public readonly createdAt!: Date;
}

PosterVersion.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        posterId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: Poster,
                key: 'id',
            },
        },
        versionNumber: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        layoutJson: {
            type: DataTypes.JSONB,
            allowNull: false,
        },
        changesDescription: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'PosterVersion',
        tableName: 'PosterVersions',
        timestamps: true,
        updatedAt: false,
    }
);

export default PosterVersion;
