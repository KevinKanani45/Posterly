'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Update Users table
    const userTable = await queryInterface.describeTable('Users');
    if (!userTable.status) {
      await queryInterface.addColumn('Users', 'status', {
        type: Sequelize.ENUM('active', 'disabled', 'suspended'),
        allowNull: false,
        defaultValue: 'active'
      });
    }
    if (!userTable.lastLogin) {
      await queryInterface.addColumn('Users', 'lastLogin', {
        type: Sequelize.DATE,
        allowNull: true
      });
    }

    // 2. Update Posters table
    const posterTable = await queryInterface.describeTable('Posters');
    
    // Add new columns
    const columnsToAdd = {
      businessName: { type: Sequelize.STRING(50), allowNull: true },
      offerTitle: { type: Sequelize.STRING(100), allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      cta: { type: Sequelize.STRING(30), allowNull: true },
      brandColor: { type: Sequelize.STRING(7), allowNull: true },
      layoutJson: { type: Sequelize.JSONB, allowNull: true },
      thumbnailUrl: { type: Sequelize.STRING(500), allowNull: true },
      fileUrl: { type: Sequelize.STRING(500), allowNull: true }
    };

    for (const [name, config] of Object.entries(columnsToAdd)) {
      if (!posterTable[name]) {
        await queryInterface.addColumn('Posters', name, config);
      }
    }

    // Fix Poster status ENUM
    // Note: Postgres ENUMs are tricky to update. We might need to drop and recreate the column if it exists with old values.
    // For MVP safety, we just ensure the column exists.
    if (!posterTable.status) {
        await queryInterface.addColumn('Posters', 'status', {
            type: Sequelize.ENUM('pending', 'processing', 'completed', 'failed'),
            allowNull: false,
            defaultValue: 'pending'
        });
    }

    // 3. Create PosterVersions table
    await queryInterface.createTable('PosterVersions', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      posterId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Posters', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      versionNumber: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      layoutJson: {
        type: Sequelize.JSONB,
        allowNull: false
      },
      changesDescription: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // 4. Create AIRequests table
    await queryInterface.createTable('AIRequests', {
      id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4
      },
      userId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      posterId: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'Posters', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      requestType: {
        type: Sequelize.ENUM('layout_generation', 'caption_generation', 'regeneration'),
        allowNull: false
      },
      prompt: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      response: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('pending', 'success', 'failed'),
        allowNull: false,
        defaultValue: 'pending'
      },
      errorMessage: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      processingTimeMs: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('AIRequests');
    await queryInterface.dropTable('PosterVersions');
    // Note: We don't roll back column additions to Users/Posters in this recovery script 
    // to avoid data loss in this specific MVP context.
  }
};
