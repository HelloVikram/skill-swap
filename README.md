# SkillSwap

SkillSwap is a small web application that helps people find learning partners. A person can offer one skill and want to learn another; the application searches the graph to reveal possible teacher-learner match.

## Why a graph database?

The important data in SkillSwap is the connection between people and skills, not just a list of people. Each person can offer and want to learn different skills, producing many possible paths through the data.

For example, finding every person who can teach JavaScript to a learner is a natural graph traversal. A relational database could do this with joins, but the query becomes less clear as the matching rules grow to include skill exchanges, cities, ratings, or availability.

SkillSwap uses **CognoDB Cloud** as its graph database. It connects through the official `neo4j-driver`, which CognoDB supports over the Bolt protocol. This project does **not** use MongoDB.

## Graph data model

```text
                         OFFERS
    (Person) ------------------------------> (Skill)
       |                                      ^
       |                                      |
       +-------------- WANTS_TO_LEARN --------+
```

### Nodes

| Node | Properties |
| --- | --- |
| `Person` | `name`, `city` |
| `Skill` | `name` |

### Relationships

| Relationship | Meaning |
| --- | --- |
| `(:Person)-[:OFFERS]->(:Skill)` | A person can teach a skill. |
| `(:Person)-[:WANTS_TO_LEARN]->(:Skill)` | A person wants to learn a skill. |

## Features

- Search a skill and see all possible teacher-learner matches.
- Add a new person, the skill they offer, and the skill they want to learn through the UI.
- Automatically create or reuse skills with Cypher `MERGE`.
- Show loading, empty, and database-error states.
- Keep database credentials in environment variables, never source code.

## Project structure

```text
skill-swap/
├── client/                 # Browser files: HTML, CSS, JavaScript
├── server/
│   ├── src/
│   │   ├── db/             # CognoDB connection
│   │   ├── routes/         # HTTP API endpoints
│   │   └── services/       # Parameterized Cypher queries
│   ├── scripts/            # Seed-data script
│   ├── .env.example        # Safe environment-variable template
│   └── package.json     
└── README.md
```

## Setup and run locally

### 1. Create a CognoDB Cloud instance

1. Sign up at [CognoDB Cloud](https://console.cognodb.com/signup).
2. Create a free `c0` instance.
3. Save the Bolt URI and generated password. The username is `cognodb`.

### 2. Add environment variables

Open a terminal in `server` and copy the template:

```powershell
Copy-Item .env.example .env
```

Update `server/.env` with your real CognoDB values:

```env
COGNODB_URI=bolt+s://your-instance-id.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your-password
PORT=3001
```

Never commit `.env` or share the password.

### 3. Install, seed, and run

```powershell
cd server
npm install
npm run seed
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

`npm run seed` loads sample people, skills, and relationships. It is safe to run again because it uses `MERGE`, which reuses matching nodes and relationships instead of creating duplicates.

## Main graph query

The search feature uses this parameterized two-hop traversal:

```cypher
MATCH (teacher:Person)-[:OFFERS]->(skill:Skill)<-[:WANTS_TO_LEARN]-(learner:Person)
WHERE toLower(skill.name) = toLower($skillName)
RETURN teacher.name, skill.name, learner.name
```

It travels from a teacher to a skill, then from that skill to a learner. `$skillName` is a query parameter supplied by the server rather than string-concatenated into Cypher.

For example, if Asha and Kabir offer JavaScript while Rohan and Meera want to learn it, the graph returns all four valid teacher-learner combinations.

## Add a person through the UI

Use **Add a person and their skills** on the page. Enter a name, city, one offered skill, and one desired skill. The application sends this data to the server, which safely creates the graph data using parameterized Cypher and `MERGE`.

To see a new person when searching JavaScript, they must either offer JavaScript or want to learn JavaScript.
