// npm run db:migrate — applies pending migrations to DATABASE_URL (or the local SQLite file).
import { connect, migrate } from './index.js';

const db = await connect();
await migrate();
console.log('Migrations complete.');
await db.close();
