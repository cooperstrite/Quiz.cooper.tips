// Subjects supply their own vocabulary and aliases. Only the grading rules are shared.
const clean = text => text.toLowerCase().replace(/[^a-z0-9]/g, '');

// Optimal string alignment counts an adjacent letter swap as one mistake.
function spellingDistance(input, word) {
  const rows = [Array.from({length:word.length+1}, (_,j)=>j)];
  for(let i=1;i<=input.length;i++){
    const row=rows[i]=[i];
    for(let j=1;j<=word.length;j++){
      row[j]=Math.min(rows[i-1][j]+1,row[j-1]+1,
        rows[i-1][j-1]+Number(input[i-1]!==word[j-1]));
      if(i>1&&j>1&&input[i-1]===word[j-2]&&input[i-2]===word[j-1]){
        row[j]=Math.min(row[j],rows[i-2][j-2]+1);
      }
    }
  }
  return rows[input.length][word.length];
}

export function spellingChecker(namesFor, { allowPlurals = false, exactWords = [] } = {}) {
  // Don't autocorrect to or from these terms, even outside the current bank.
  const exact = new Set(exactWords.map(clean));
  const exactOnly = input => exact.has(input) ||
    (allowPlurals && input.endsWith('s') && exact.has(input.slice(0,-1)));
  function matches(term, input) {
    return namesFor(term).some(name => {
      const word = clean(name);
      return input === word || (allowPlurals && !word.endsWith('s') && input === word + 's');
    });
  }

  function gradeSpelling(term, answer, bank) {
    const input = clean(answer.trim().replace(/^(the|a|an)\s+/i, ''));
    if (matches(term, input)) return { correct: true };

    // An exact answer for another term must never count as a spelling mistake.
    const wrong = { correct: false, spelling: term.name };
    if (input.length < 3 || exactOnly(input) || Object.values(bank).some(other => matches(other, input))) return wrong;

    let best = Infinity, spelling;
    for (const name of namesFor(term)) {
      const word = clean(name);
      const limit = word.length <= 3 ? 0 : word.length < 8 ? 1 : word.length < 13 ? 2 : 3;
      if (!limit || exactOnly(word) || Math.abs(input.length - word.length) > limit) continue;
      const distance = spellingDistance(input, word);
      if (distance <= limit && distance < best) {
        best = distance;
        spelling = name;
      }
    }
    return spelling ? { correct: true, spelling } : wrong;
  }

  return { accepts: (term, answer) => matches(term, clean(answer)), gradeSpelling };
}
