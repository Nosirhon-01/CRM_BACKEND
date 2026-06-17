const { Client } = require('pg');

const connectionString = 'postgresql://postgres:1234@localhost:5432/crm?schema=public';

async function main() {
  const client = new Client({
    connectionString: connectionString,
  });

  try {
    await client.connect();
    console.log('Connected to PostgreSQL');

    const phoneSuffix = '%976111330';

    const tables = ['Student', 'Teacher', 'User', 'Otp'];

    for (const table of tables) {
      const res = await client.query(`DELETE FROM "${table}" WHERE phone LIKE $1`, [phoneSuffix]);
      console.log(`Deleted ${res.rowCount} rows from ${table}`);
    }

  } catch (err) {
    console.error('Error executing queries:', err.message);
  } finally {
    await client.end();
    console.log('Disconnected from PostgreSQL');
  }
}

main();
