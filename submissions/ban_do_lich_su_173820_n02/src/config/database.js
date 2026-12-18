require('dotenv').config();

const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.resolve(
    process.cwd(),
    process.env.DB_PATH || path.join('database', 'history_map.sqlite')
);

let dbInstance = null;
let txQueue = Promise.resolve();

function normalizeResult(context) {
    return {
        lastID: context?.lastID ?? 0,
        changes: context?.changes ?? 0,
    };
}

function getDb() {
    if (!dbInstance) {
        fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
        dbInstance = new sqlite3.Database(DB_PATH);
        dbInstance.configure('busyTimeout', 5000);
    }
    return dbInstance;
}

function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDb().run(sql, params, function onRun(err) {
            if (err) return reject(err);
            return resolve(normalizeResult(this));
        });
    });
}

function get(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDb().get(sql, params, (err, row) => {
            if (err) return reject(err);
            return resolve(row || null);
        });
    });
}

function all(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDb().all(sql, params, (err, rows) => {
            if (err) return reject(err);
            return resolve(rows || []);
        });
    });
}

async function initializeDatabaseConnection() {
    getDb();
    await run('PRAGMA foreign_keys = ON');
    await get('SELECT 1');
    console.log(`Da ket noi SQLite database "${DB_PATH}".`);
}

function transaction(callback) {
    const task = txQueue.then(async () => {
        await run('BEGIN IMMEDIATE');
        try {
            const client = { run, get, all };
            const result = await callback(client);
            await run('COMMIT');
            return result;
        } catch (err) {
            await run('ROLLBACK').catch(() => {});
            throw err;
        }
    });
    txQueue = task.catch(() => {});
    return task;
}

module.exports = {
    db: { getDb, path: DB_PATH },
    initializeDatabaseConnection,
    run,
    get,
    all,
    transaction,
};
