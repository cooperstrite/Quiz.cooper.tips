// Fisher–Yates for answer choices, presentation order and fresh question decks.
export function shuffle(values) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const memory = new Map();

// Each activity has its own cycle of stable IDs. Drawing a round only plans
// its order. Mark a question when it appears so leaving early costs no cards.
export function questionDeck(name, items, idOf = item => item) {
  const key = name + '-seen';
  const cards = new Map(items.map(item => [idOf(item), item]));
  if (!cards.size || cards.size !== items.length) throw new Error('Invalid question bank ' + name);

  function history() {
    let ids = memory.get(key);
    if (!ids) {
      try { ids = JSON.parse(localStorage.getItem(key)); }
      catch { return []; }
    }
    return Array.isArray(ids) ? [...new Set(ids.filter(id => cards.has(id)))] : [];
  }

  function mark(...shown) {
    let seen = history();
    for (const item of shown) {
      const id = idOf(item);
      if (!cards.has(id)) continue;
      if (seen.length === cards.size) seen = [];
      if (!seen.includes(id)) seen.push(id);
    }
    try {
      localStorage.setItem(key, JSON.stringify(seen));
      memory.delete(key);
    } catch { memory.set(key, seen); }
  }

  // A topic can be a term shared by several formats, or a lab concept.
  // Prefer a different topic whenever the current cycle has one available.
  function draw(count = 1, { groupSize = cards.size, topic, used = new Set() } = {}) {
    const seen = history();
    let remaining = shuffle([...cards.keys()].filter(id => !seen.includes(id)));
    const result = [];
    while (result.length < count) {
      if (!remaining.length) {
        // At a cycle boundary, defer the current round's cards and the
        // most recently seen cards. Never duplicate a term on one board.
        const group = result.slice(result.length - result.length % groupSize);
        const recent = [...seen, ...result].slice(-Math.ceil(cards.size / 4));
        const priority = id => group.includes(id) ? 2 : recent.includes(id) ? 1 : 0;
        remaining = shuffle(cards.keys()).sort((a,b) => priority(a) - priority(b));
      }
      const fresh = topic ? remaining.findIndex(id => !used.has(topic(cards.get(id)))) : 0;
      const [id] = remaining.splice(Math.max(0, fresh), 1);
      if (topic) used.add(topic(cards.get(id)));
      result.push(id);
    }
    return result.map(id => cards.get(id));
  }

  return { draw, mark };
}
