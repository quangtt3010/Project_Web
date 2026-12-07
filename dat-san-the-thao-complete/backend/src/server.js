require('dotenv').config();

const app = require('./app');
const { sequelize } = require('./config/database');
require('./models');
const { seedAll } = require('./seeders/seedAll');

const PORT = Number(process.env.PORT || 5000);

async function bootstrap() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await seedAll();

    app.listen(PORT, () => {
      console.log(`🚀 Unified Server chạy tại http://localhost:${PORT}`);
      console.log(`📦 Database dialect: ${sequelize.getDialect()}`);
    });
  } catch (error) {
    console.error('❌ Không thể khởi động server:', error);
    process.exit(1);
  }
}

bootstrap();
