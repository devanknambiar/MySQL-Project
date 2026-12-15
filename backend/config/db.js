import mysql from 'mysql2/promise';
import { getMysqlConnectionOptions } from './mysqlConnectionOptions.js';

const pool = mysql.createPool({
  ...getMysqlConnectionOptions(),
  database: process.env.DB_NAME || 'project_management_db',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0,
  dateStrings: true,
  timezone: 'Z'
});

export default pool;
