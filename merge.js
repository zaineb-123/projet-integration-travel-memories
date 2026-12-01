const { Client } = require('pg');

async function main() {
  const src = new Client({ host: 'db', user: 'postgres', password: 'postgres', database: 'travel_memories_test' });
  const dst = new Client({ host: 'db', user: 'postgres', password: 'postgres', database: 'travel_memories_merge' });

  await src.connect();
  await dst.connect();

  console.log('Connexions OK');
  console.log('Source:', (await src.query('SELECT COUNT(*) FROM users')).rows[0]);
  console.log('Destination:', (await dst.query('SELECT COUNT(*) FROM users')).rows[0]);

  await src.end();
  await dst.end();
}
main().catch(e => { console.error(e); process.exit(1); });
