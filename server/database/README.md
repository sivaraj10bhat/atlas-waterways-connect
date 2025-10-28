Migration & DB initialization

- Database path: ./database/ferry_system.db
- To initialize DB (creates tables):

  node ./server/database/init.js

- To run migration from memory store to sqlite:

  node ./server/database/migrate.js

Note: The server auto-initializes DB on startup when AUTO_INIT_DB=1 or when server/index.js calls initDatabase().
