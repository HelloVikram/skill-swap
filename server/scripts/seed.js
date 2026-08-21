import { driver, closeDatabase } from '../src/db/cognodb.js';

const people = [
  { name: 'Asha', city: 'Bengaluru', offers: ['JavaScript'], wants: ['Public Speaking'] },
  { name: 'Rohan', city: 'Mumbai', offers: ['Public Speaking'], wants: ['JavaScript'] },
  { name: 'Meera', city: 'Delhi', offers: ['Python'], wants: ['JavaScript'] },
  { name: 'Kabir', city: 'Pune', offers: ['JavaScript'], wants: ['Python'] }
];

const session = driver.session();

try {
  for (const person of people) {
    await session.run(
      `MERGE (person:Person {name: $name})
       SET person.city = $city
       WITH person
       UNWIND $offers AS offeredSkill
       MERGE (skill:Skill {name: offeredSkill})
       MERGE (person)-[:OFFERS]->(skill)`,
      person
    );

    await session.run(
      `MATCH (person:Person {name: $name})
       WITH person
       UNWIND $wants AS desiredSkill
       MERGE (skill:Skill {name: desiredSkill})
       MERGE (person)-[:WANTS_TO_LEARN]->(skill)`,
      person
    );
  }
  console.log('Seed data created successfully.');
} finally {
  await session.close();
  await closeDatabase();
}
