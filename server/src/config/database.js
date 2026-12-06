import sql from 'mssql';

let connectedPool;
let pendingConnection;

function parseBoolean(value, name, defaultValue) {
  if (value == null || value === '') return defaultValue;

  const normalized = String(value).trim().toLowerCase();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;

  throw new Error(`${name} must be either true or false.`);
}

function parseOptionalPort(value) {
  if (value == null || String(value).trim() === '') return undefined;

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT must be a whole number from 1 to 65535, or left blank.');
  }

  return port;
}

// Build the driver config separately so it can be validated without a live DB.
export function createDatabaseConfig(source = process.env) {
  const requiredVariables = ['DB_SERVER', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
  const missingVariables = requiredVariables.filter((name) => !String(source[name] || '').trim());

  if (missingVariables.length) {
    throw new Error(`Missing required SQL Server settings: ${missingVariables.join(', ')}.`);
  }

  const instanceName = String(source.DB_INSTANCE_NAME || '').trim();
  const options = {
    encrypt: parseBoolean(source.DB_ENCRYPT, 'DB_ENCRYPT', true),
    trustServerCertificate: parseBoolean(
      source.DB_TRUST_SERVER_CERTIFICATE,
      'DB_TRUST_SERVER_CERTIFICATE',
      false,
    ),
  };

  if (instanceName) options.instanceName = instanceName;

  return {
    server: String(source.DB_SERVER).trim(),
    port: parseOptionalPort(source.DB_PORT),
    database: String(source.DB_NAME).trim(),
    user: String(source.DB_USER).trim(),
    password: String(source.DB_PASSWORD),
    options,
  };
}

// Return only driver diagnostics, with authentication values removed.
export function getSafeDatabaseErrorDetails(error, source = process.env) {
  const code = String(error?.code || 'UNKNOWN');
  let message = String(error?.message || 'Unknown SQL Server error');

  const secrets = [source.DB_PASSWORD, source.DB_USER]
    .filter((value) => typeof value === 'string' && value.length > 0)
    .sort((left, right) => right.length - left.length);

  for (const secret of secrets) {
    message = message.split(secret).join('[REDACTED]');
  }

  message = message.replace(/(password|pwd)\s*[:=]\s*[^;,\s]+/gi, '$1=[REDACTED]');

  return {
    code: /^[A-Z0-9_]+$/i.test(code) ? code : 'UNKNOWN',
    message: message.slice(0, 500),
  };
}

// Reuse one connection pool for the lifetime of this Node.js process.
export async function getDatabasePool() {
  if (connectedPool?.connected) return connectedPool;

  if (!pendingConnection) {
    const pool = new sql.ConnectionPool(createDatabaseConfig());
    pendingConnection = pool.connect()
      .then((connection) => {
        connectedPool = connection;
        connection.on('error', () => {
          connectedPool = undefined;
          pendingConnection = undefined;
        });
        return connection;
      })
      .catch((error) => {
        pendingConnection = undefined;
        throw error;
      });
  }

  return pendingConnection;
}

// Run a minimal read-only query to verify connectivity without needing tables.
export async function testDatabaseConnection() {
  const pool = await getDatabasePool();
  await pool.request().query('SELECT 1 AS connected');
  return true;
}
