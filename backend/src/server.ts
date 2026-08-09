import app from './app';
import { prisma } from './config/prisma';

const PORT = process.env.PORT || 5000;

async function main() {
  try {
    await prisma.$connect();
    console.log('Successfully connected to PostgreSQL database via Prisma ORM.');

    app.listen(PORT, () => {
      console.log(`Mini ERP + CRM Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server due to database connection error:', error);
    process.exit(1);
  }
}

main();
