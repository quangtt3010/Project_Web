const path = require('path');
const fs = require('fs');
const { Sequelize } = require('sequelize');

function createSequelizeInstance() {
  const dialect = process.env.DB_DIALECT || 'sqlite';

  if (dialect === 'mysql') {
    return new Sequelize(
      process.env.DB_NAME || 'dat_san_the_thao',
      process.env.DB_USER || 'root',
      process.env.DB_PASSWORD || '',
      {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        dialect: 'mysql',
        logging: false,
        pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
        timezone: '+07:00',
      }
    );
  }

  const storagePath = process.env.DB_STORAGE || path.join(__dirname, '../../data/dat_san.sqlite');
  if (storagePath !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(storagePath)), { recursive: true });
  }

  return new Sequelize({
    dialect: 'sqlite',
    storage: storagePath,
    logging: false,
  });
}

const sequelize = createSequelizeInstance();

module.exports = { sequelize, createSequelizeInstance };
