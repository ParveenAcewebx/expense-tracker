const { Sequelize } = require('sequelize');
const env = require('./env');

const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: 'mysql',
  logging: env.nodeEnv === 'development' ? console.log : false,
  pool: {
    min: 0,
    max: 10,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    underscored: true,
    timestamps: true,
  },
});

// Plain config for Sequelize CLI
const cliConfig = {
  username: env.db.user,
  password: env.db.password,
  database: env.db.name,
  host: env.db.host,
  port: env.db.port,
  dialect: 'mysql',
  define: {
    underscored: true,
    timestamps: true,
  },
};

module.exports = sequelize;
module.exports.sequelize = sequelize;
module.exports.development = cliConfig;
module.exports.production = { ...cliConfig, logging: false };
module.exports.test = { ...cliConfig, database: `${env.db.name}_test` };
