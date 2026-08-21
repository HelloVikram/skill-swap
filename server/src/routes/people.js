import { Router } from 'express';
import { addPerson } from '../services/personService.js';

const router = Router();
const fields = ['name', 'city', 'offeredSkill', 'desiredSkill'];

router.post('/', async (req, res, next) => {
  const person = Object.fromEntries(fields.map((field) => [
    field,
    typeof req.body[field] === 'string' ? req.body[field].trim() : ''
  ]));
  if (fields.some((field) => !person[field])) {
    return res.status(400).json({ error: 'Please complete every field before adding a person.' });
  }
  try {
    await addPerson(person);
    return res.status(201).json({ message: `${person.name} was added successfully.` });
  } catch (error) { return next(error); }
});

export default router;
