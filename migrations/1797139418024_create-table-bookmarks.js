/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('bookmarks', {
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
  });

  pgm.createIndex('bookmarks', 'user_id');
  pgm.createIndex('bookmarks', 'job_id');
  pgm.addConstraint(
    'bookmarks',
    'bookmarks_user_id_job_id_unique',
    'UNIQUE(user_id, job_id)',
  );
};

exports.down = (pgm) => {
  pgm.dropTable('bookmarks');
};
