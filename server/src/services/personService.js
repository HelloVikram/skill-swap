import { driver } from '../db/cognodb.js';

export async function addPerson({ name, city, offeredSkill, desiredSkill }) {
  const session = driver.session();
  try {
    await session.run(
      `MERGE (person:Person {name: $name})
       SET person.city = $city
       WITH person
       MERGE (offered:Skill {name: $offeredSkill})
       MERGE (desired:Skill {name: $desiredSkill})
       MERGE (person)-[:OFFERS]->(offered)
       MERGE (person)-[:WANTS_TO_LEARN]->(desired)`,
      { name, city, offeredSkill, desiredSkill }
    );
  } finally { await session.close(); }
}
