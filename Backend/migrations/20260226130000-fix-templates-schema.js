'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableInfo = await queryInterface.describeTable('Templates');
    
    // Remove old columns from previous incorrect migration if they exist
    if (tableInfo.category) await queryInterface.removeColumn('Templates', 'category');
    if (tableInfo.layoutType) await queryInterface.removeColumn('Templates', 'layoutType');
    if (tableInfo.defaultConfig) await queryInterface.removeColumn('Templates', 'defaultConfig');
    if (tableInfo.thumbnailUrl) await queryInterface.removeColumn('Templates', 'thumbnailUrl');

    // Add correctly named columns if they don't exist
    if (!tableInfo.description) {
      await queryInterface.addColumn('Templates', 'description', {
        type: Sequelize.TEXT,
        allowNull: true
      });
    }
    if (!tableInfo.layoutRules) {
      await queryInterface.addColumn('Templates', 'layoutRules', {
        type: Sequelize.JSONB,
        allowNull: true // Temporarily allow null for migration safety
      });
    }
    if (!tableInfo.stylePresets) {
      await queryInterface.addColumn('Templates', 'stylePresets', {
        type: Sequelize.JSONB,
        allowNull: true
      });
    }
    if (!tableInfo.dimensions) {
      await queryInterface.addColumn('Templates', 'dimensions', {
        type: Sequelize.JSONB,
        allowNull: true
      });
    }
    if (!tableInfo.previewUrl) {
      await queryInterface.addColumn('Templates', 'previewUrl', {
        type: Sequelize.STRING(500),
        allowNull: true
      });
    }

    // After adding columns, ensure non-null constraints if needed (but for MVP migrations, keep it simple)
  },

  async down(queryInterface, Sequelize) {
    // No-op for safety in this MVP phase
  }
};
