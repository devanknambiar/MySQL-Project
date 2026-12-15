const localHosts = new Set(['localhost', '127.0.0.1', '::1']);

export function getMysqlConnectionOptions() {
  const host = process.env.DB_HOST || 'localhost';

  return {
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    allowPublicKeyRetrieval: localHosts.has(host)
  };
}
