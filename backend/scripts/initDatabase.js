import 'dotenv/config';
import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
import { getMysqlConnectionOptions } from '../config/mysqlConnectionOptions.js';

const connection = await mysql.createConnection({
  ...getMysqlConnectionOptions(),
  multipleStatements: true
});

function splitRoutineStatements(source) {
  const statements = [];
  let delimiter = ';';
  let buffer = '';

  for (const line of source.split(/\r?\n/)) {
    const directive = line.match(/^\s*DELIMITER\s+(\S+)\s*$/i);
    if (directive) {
      delimiter = directive[1];
      continue;
    }

    buffer += `${line}\n`;
    let boundary;
    while ((boundary = buffer.indexOf(delimiter)) >= 0) {
      const statement = buffer.slice(0, boundary).trim();
      if (statement) statements.push(statement);
      buffer = buffer.slice(boundary + delimiter.length);
    }
  }

  if (buffer.trim()) throw new Error('Unterminated statement in SQL routine file.');
  return statements;
}

async function applyRoutineFile(file) {
  const source = await readFile(new URL(`../../database/${file}`, import.meta.url), 'utf8');
  for (const statement of splitRoutineStatements(source)) {
    await connection.query(statement);
  }
  console.log(`Applied database/${file}`);
}

try {
  await connection.query(await readFile(new URL('../../database/schema.sql', import.meta.url), 'utf8'));
  console.log('Applied database/schema.sql');

  const [counts] = await connection.query(
    `SELECT
      (SELECT COUNT(*) FROM Employee) AS employees,
      (SELECT COUNT(*) FROM Project) AS projects,
      (SELECT COUNT(*) FROM Task) AS tasks`
  );
  const isEmptyDatabase = Object.values(counts[0]).every((count) => Number(count) === 0);
  if (isEmptyDatabase) {
    const sql = await readFile(new URL('../../database/sample_data.sql', import.meta.url), 'utf8');
    await connection.query(sql);
    console.log('Applied database/sample_data.sql');
  } else {
    console.log('Preserved existing records; sample data was not reinserted.');
  }

  await connection.query(await readFile(new URL('../../database/views.sql', import.meta.url), 'utf8'));
  console.log('Applied database/views.sql');
  await applyRoutineFile('stored_procedures.sql');
  await applyRoutineFile('triggers.sql');
  console.log(`Database ${process.env.DB_NAME || 'project_management_db'} initialized.`);
} catch (error) {
  console.error(`Database initialization failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await connection.end();
}
