import { Model, DataTypes } from 'sequelize';
import sequelize from '../db';
import { Poster as PosterType, PosterStatus, LayoutJSON } from '../../types';
import User from './User';
import Template from './Template';

class Poster extends Model<PosterType> implements PosterType {
    declare id: string;
    declare userId: string;
    declare title: string;
    declare businessName?: string;
    declare offerTitle?: string;
    declare description?: string;
    declare cta?: string;
    declare brandColor?: string;
    declare templateId: string;
    declare layoutJson: LayoutJSON;
    declare thumbnailUrl?: string;
    declare fileUrl?: string;
    declare status: PosterStatus;
    declare readonly createdAt: Date;
    declare readonly updatedAt: Date;
}

Poster.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: User,
                key: 'id',
            },
        },
        title: {
            type: DataTypes.STRING(512),
            allowNull: false,
        },
        businessName: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        offerTitle: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        cta: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        brandColor: {
            type: DataTypes.STRING(7),
            allowNull: true,
        },
        templateId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: Template,
                key: 'id',
            },
        },
        layoutJson: {
            type: DataTypes.JSONB,
            allowNull: false,
        },
        thumbnailUrl: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        fileUrl: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        status: {
            type: DataTypes.ENUM('draft', 'completed', 'archived'),
            allowNull: false,
            defaultValue: 'draft',
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'Poster',
        tableName: 'Posters',
        timestamps: true,
    }
);

export default Poster;
