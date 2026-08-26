const { init, seedIfEmpty } = require('./db');

init();
seedIfEmpty();

console.log('Database initialized and seeded (if empty).');
