const form = document.querySelector('#search-form');
const skillInput = document.querySelector('#skill');
const message = document.querySelector('#message');
const results = document.querySelector('#results');
const personForm = document.querySelector('#person-form');
const addMessage = document.querySelector('#add-message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const skill = skillInput.value.trim();
  if (!skill) return;

  results.innerHTML = '';
  message.className = 'notice';
  message.textContent = 'Looking through the skill graph...';

  try {
    const response = await fetch(`/api/matches?skill=${encodeURIComponent(skill)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);

    if (!data.matches.length) {
      message.textContent = `No matches found for ${skill}. Try JavaScript or Python.`;
      return;
    }

    message.textContent = '';
    for (const match of data.matches) {
      const card = document.createElement('article');
      const skillLabel = document.createElement('span');
      skillLabel.textContent = match.skill;
      const title = document.createElement('h2');
      title.textContent = `${match.teacher} can teach ${match.learner}`;
      const teacher = document.createElement('p');
      teacher.textContent = `Teacher: ${match.teacher} (${match.teacherCity})`;
      const learner = document.createElement('p');
      learner.textContent = `Learner: ${match.learner} (${match.learnerCity})`;
      card.append(skillLabel, title, teacher, learner);
      results.append(card);
    }
  } catch (error) {
    message.className = 'notice error';
    message.textContent = error.message || 'Something went wrong. Please try again.';
  }
});

personForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const person = {
    name: document.querySelector('#name').value.trim(),
    city: document.querySelector('#city').value.trim(),
    offeredSkill: document.querySelector('#offered-skill').value.trim(),
    desiredSkill: document.querySelector('#desired-skill').value.trim()
  };

  addMessage.className = 'notice';
  addMessage.textContent = 'Adding this person to CognoDB...';

  try {
    const response = await fetch('/api/people', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(person)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    personForm.reset();
    addMessage.textContent = `${data.message} Search for ${person.offeredSkill} or ${person.desiredSkill} to explore new matches.`;
  } catch (error) {
    addMessage.className = 'notice error';
    addMessage.textContent = error.message || 'Could not add this person. Please try again.';
  }
});
