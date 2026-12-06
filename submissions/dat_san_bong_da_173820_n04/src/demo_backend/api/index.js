import { getPool } from "../src/config/db.js";
import { createApp } from "../src/app.js";

const pool = getPool();
const app = createApp(pool);

export default app;
