/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('jobs', {
    id: {
      type: 'text',
      primaryKey: true,
    },
    company_id: {
      type: 'text',
      notNull: true,
      references: 'companies',
      onDelete: 'CASCADE',
    },
    category_id: {
      type: 'text',
      notNull: true,
      references: 'categories',
      onDelete: 'CASCADE',
    },
    title: {
      type: 'text',
      notNull: true,
    },
    description: {
      type: 'text',
      notNull: true,
    },
    job_type: {
      type: 'text',
      notNull: true,
    },
    experience_level: {
      type: 'text',
      notNull: true,
    },
    location_type: {
      type: 'text',
      notNull: true,
    },
    location_city: {
      type: 'text',
    },
    salary_min: {
      type: 'integer',
    },
    salary_max: {
      type: 'integer',
    },
    is_salary_visible: {
      type: 'boolean',
    },
    status: {
      type: 'text',
      notNull: true,
    },
  });

  pgm.createIndex('jobs', 'company_id');
  pgm.createIndex('jobs', 'category_id');
  pgm.createIndex('jobs', 'title');
};

exports.down = (pgm) => {
  pgm.dropTable('jobs');
};
