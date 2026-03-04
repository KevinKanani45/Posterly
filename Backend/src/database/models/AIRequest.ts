import { Model, DataTypes } from 'sequelize';
import sequelize from '../db';
import { AIRequest as AIRequestType, AIRequestType as ReqType, AIRequestStatus } from '../../types';
import User from './User';
import Poster from './Poster';

class AIRequest extends Model<AIRequestType> implements AIRequestType {
    declare id: string;
    declare userId?: string;
    declare posterId?: string;
    declare requestType: ReqType;
    declare prompt: string;
    declare response?: any;
    declare status: AIRequestStatus;
    declare errorMessage?: string;
    declare processingTimeMs?: number;
    declare readonly createdAt: Date;
    declare readonly updatedAt: Date;
}

AIRequest.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: User,
                key: 'id',
            },
        },
        posterId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: Poster,
                key: 'id',
            },
        },
        requestType: {
            type: DataTypes.ENUM('layout_generation', 'caption_generation', 'regeneration'),
            allowNull: false,
        },
        prompt: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        response: {
            type: DataTypes.JSONB,
            allowNull: true,
        },
        status: {
            type: DataTypes.ENUM('pending', 'success', 'failed'),
            allowNull: false,
            defaultValue: 'pending',
        },
        errorMessage: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        processingTimeMs: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'AIRequest',
        tableName: 'AIRequests',
        timestamps: true,
    }
);

export default AIRequest;
