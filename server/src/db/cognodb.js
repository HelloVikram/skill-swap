import neo4j from 'neo4j-driver';
import 'dotenv/config';

const requiredVariables = ['COGNODB_URI', 'COGNODB_USERNAME', 'COGNODB_PASSWORD'];

export function validateDatabaseConfig() {
  const missing = requiredVariables.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  }
}

validateDatabaseConfig();

export const driver = neo4j.driver(
  process.env.COGNODB_URI,
  neo4j.auth.basic(process.env.COGNODB_USERNAME, process.env.COGNODB_PASSWORD)
);

export async function closeDatabase() {
  await driver.close();
}
