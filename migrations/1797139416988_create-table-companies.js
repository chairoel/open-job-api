/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('companies', {
    id: {
      type: 'text',
      primaryKey: true,
    },
    name: {
      type: 'text',
      notNull: true,
    },
    location: {
      type: 'text',
      notNull: true,
    },
    description: {
      type: 'text',
    },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('companies');
};
