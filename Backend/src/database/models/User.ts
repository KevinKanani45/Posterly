import { Model, DataTypes } from 'sequelize';
import sequelize from '../db';
import { User as UserType, UserRole, UserStatus } from '../../types';

class User extends Model<UserType> implements UserType {
    declare id: string;
    declare email: string;
    declare password: string;
    declare name: string;
    declare role: UserRole;
    declare status: UserStatus;
    declare lastLogin?: Date;
    declare readonly createdAt: Date;
    declare readonly updatedAt: Date;
}

User.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            },
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        role: {
            type: DataTypes.ENUM('user', 'admin'),
            allowNull: false,
            defaultValue: 'user',
        },
        status: {
            type: DataTypes.ENUM('active', 'disabled', 'suspended'),
            allowNull: false,
            defaultValue: 'active',
        },
        lastLogin: {
            type: DataTypes.DATE,
            allowNull: true,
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
        modelName: 'User',
        tableName: 'Users',
        timestamps: true,
    }
);

export default User;
