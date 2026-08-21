import { driver } from '../db/cognodb.js';

export async function findMatches(skillName) {
  const session = driver.session();

  try {
    const result = await session.run(
      `MATCH (teacher:Person)-[:OFFERS]->(skill:Skill)<-[:WANTS_TO_LEARN]-(learner:Person)
       WHERE toLower(skill.name) = toLower($skillName)
       RETURN teacher.name AS teacher, teacher.city AS teacherCity,
              skill.name AS skill, learner.name AS learner, learner.city AS learnerCity
       ORDER BY teacher.name`,
      { skillName }
    );

    return result.records.map((record) => record.toObject());
  } finally {
    await session.close();
  }
}
