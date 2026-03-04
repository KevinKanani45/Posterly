import { Model, DataTypes } from 'sequelize';
import sequelize from '../db';
import { Template as TemplateType } from '../../types';

class Template extends Model<TemplateType> implements TemplateType {
    declare id: string;
    declare name: string;
    declare description?: string;
    declare layoutRules: any;
    declare stylePresets: any;
    declare dimensions: { width: number; height: number };
    declare previewUrl?: string;
    declare isActive: boolean;
    declare readonly createdAt: Date;
    declare readonly updatedAt: Date;
}

Template.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        layoutRules: {
            type: DataTypes.JSONB,
            allowNull: false,
        },
        stylePresets: {
            type: DataTypes.JSONB,
            allowNull: false,
        },
        dimensions: {
            type: DataTypes.JSONB,
            allowNull: false,
        },
        previewUrl: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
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
        modelName: 'Template',
        tableName: 'Templates',
        timestamps: true,
    }
);

export default Template;
