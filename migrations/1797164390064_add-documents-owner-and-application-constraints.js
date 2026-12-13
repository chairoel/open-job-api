/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('documents', {
    id: {
      type: 'text',
      primaryKey: true,
    },
    filename: {
      type: 'text',
      notNull: true,
    },
    original_name: {
      type: 'text',
      notNull: true,
    },
    size: {
      type: 'integer',
      notNull: true,
    },
    user_id: {
      type: 'text',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
  });

  pgm.addColumns('companies', {
    owner_id: {
      type: 'text',
      references: 'users',
      onDelete: 'SET NULL',
    },
  });

  pgm.addColumns('applications', {
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  pgm.addConstraint('applications', 'applications_user_id_job_id_unique', {
    unique: ['user_id', 'job_id'],
  });
};

exports.down = (pgm) => {
  pgm.dropConstraint('applications', 'applications_user_id_job_id_unique');
  pgm.dropColumns('applications', 'created_at');
  pgm.dropColumns('companies', 'owner_id');
  pgm.dropTable('documents');
};
