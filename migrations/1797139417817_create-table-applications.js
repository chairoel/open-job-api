/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('applications', {
    id: {
      type: 'text',
      primaryKey: true,
    },
    user_id: {
      type: 'text',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
    job_id: {
      type: 'text',
      notNull: true,
      references: 'jobs',
      onDelete: 'CASCADE',
    },
    status: {
      type: 'text',
      notNull: true,
    },
  });

  pgm.createIndex('applications', 'user_id');
  pgm.createIndex('applications', 'job_id');
};

exports.down = (pgm) => {
  pgm.dropTable('applications');
};
