import { Router } from 'express';
import { findMatches } from '../services/matchService.js';

const router = Router();

router.get('/', async (req, res, next) => {
  const skillName = req.query.skill?.trim();

  if (!skillName) {
    return res.status(400).json({ error: 'Please provide a skill to search for.' });
  }

  try {
    const matches = await findMatches(skillName);
    return res.json({ matches });
  } catch (error) {
    return next(error);
  }
});

export default router;
