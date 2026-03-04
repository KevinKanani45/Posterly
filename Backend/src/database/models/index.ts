import User from './User';
import Poster from './Poster';
import Template from './Template';
import PosterVersion from './PosterVersion';
import AIRequest from './AIRequest';

// Associations
User.hasMany(Poster, { foreignKey: 'userId', onDelete: 'CASCADE' });
Poster.belongsTo(User, { foreignKey: 'userId' });

Template.hasMany(Poster, { foreignKey: 'templateId' });
Poster.belongsTo(Template, { foreignKey: 'templateId' });

Poster.hasMany(PosterVersion, { foreignKey: 'posterId', onDelete: 'CASCADE' });
PosterVersion.belongsTo(Poster, { foreignKey: 'posterId' });

User.hasMany(AIRequest, { foreignKey: 'userId', onDelete: 'SET NULL' });
AIRequest.belongsTo(User, { foreignKey: 'userId' });

Poster.hasMany(AIRequest, { foreignKey: 'posterId', onDelete: 'SET NULL' });
AIRequest.belongsTo(Poster, { foreignKey: 'posterId' });

export { User, Poster, Template, PosterVersion, AIRequest };
