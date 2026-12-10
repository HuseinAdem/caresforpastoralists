// Shared MySQL pool factory for standalone scripts.
// MySQL 8's caching_sha2_password auth requires the server's RSA public key;
// over plaintext connections mysql2 needs allowPublicKeyRetrieval=true.
// Disable via MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL=false (e.g. behind TLS).
import { createPool } from 'mysql2/promise'

export function createDbPool(extra = {}) {
  const allowPublicKeyRetrieval =
    (process.env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL ?? 'true') === 'true'

  const databaseUrl = process.env.DATABASE_URL
  return databaseUrl
    ? createPool(
        `${databaseUrl}${databaseUrl.includes('?') ? '&' : '?'}allowPublicKeyRetrieval=${allowPublicKeyRetrieval}`,
      )
    : createPool({
        host: process.env.MYSQL_HOST ?? 'localhost',
        port: Number(process.env.MYSQL_PORT ?? 3306),
        user: process.env.MYSQL_USER ?? 'root',
        password: process.env.MYSQL_PASSWORD ?? '',
        database: process.env.MYSQL_DATABASE ?? 'cfpo',
        waitForConnections: true,
        connectionLimit: 10,
        multipleStatements: true,
        enableKeepAlive: true,
        allowPublicKeyRetrieval,
        ...extra,
      })
}
