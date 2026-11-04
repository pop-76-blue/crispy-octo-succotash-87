/* Shared quiz engine (vanilla JS, no dependencies).
   initMCQuiz({ container, questions, scoreEl, checkBtn, resetBtn })
   Single-answer question: { lesson, q, options: [...], answer: index, why }
   Select-all question:    { lesson, q, options: [...], answer: [indexes], multi: true, why }
   Select-all questions are all-or-nothing: the exact set of correct options must be ticked. */

function initMCQuiz(cfg) {
  const container = document.getElementById(cfg.container);
  const scoreEl = document.getElementById(cfg.scoreEl);
  const total = cfg.questions.length;
  let lastLesson = null;
  const letter = j => String.fromCharCode(65 + j);

  cfg.questions.forEach((item, i) => {
    if (item.lesson && item.lesson !== lastLesson) {
      const h = document.createElement('div');
      h.className = 'mc-lesson';
      h.textContent = item.lesson;
      container.appendChild(h);
      lastLesson = item.lesson;
    }
    const block = document.createElement('div');
    block.className = 'mc-q';
    block.dataset.index = i;
    const type = item.multi ? 'checkbox' : 'radio';
    const opts = item.options.map((o, j) =>
      `<label class="mc-opt"><input type="${type}" name="mcq${i}" value="${j}"> <span>${letter(j)}. ${o}</span></label>`
    ).join('');
    const hint = item.multi ? ' <em class="mc-hint">(select all that apply)</em>' : '';
    block.innerHTML = `<div class="mc-prompt"><strong>${i + 1}.</strong> ${item.q}${hint}</div>${opts}<div class="mc-why"></div>`;
    container.appendChild(block);
  });

  function check() {
    let correct = 0;
    cfg.questions.forEach((item, i) => {
      const block = container.querySelector(`.mc-q[data-index="${i}"]`);
      const picked = Array.from(block.querySelectorAll('input:checked')).map(x => parseInt(x.value, 10)).sort();
      const want = (Array.isArray(item.answer) ? item.answer.slice() : [item.answer]).sort();
      const ok = picked.length === want.length && picked.every((v, k) => v === want[k]);
      const why = block.querySelector('.mc-why');
      block.classList.remove('right', 'wrong');
      if (ok) {
        block.classList.add('right');
        correct++;
        why.textContent = item.why || '';
      } else {
        block.classList.add('wrong');
        const label = want.map(letter).join(', ');
        why.textContent = `Correct answer${want.length > 1 ? 's' : ''}: ${label}. ${item.why || ''}`;
      }
    });
    scoreEl.textContent = `Score: ${correct} / ${total}`;
  }

  function reset() {
    container.querySelectorAll('input:checked').forEach(r => { r.checked = false; });
    container.querySelectorAll('.mc-q').forEach(b => {
      b.classList.remove('right', 'wrong');
      b.querySelector('.mc-why').textContent = '';
    });
    scoreEl.textContent = `Score: — / ${total}`;
  }

  document.getElementById(cfg.checkBtn).addEventListener('click', check);
  document.getElementById(cfg.resetBtn).addEventListener('click', reset);
  scoreEl.textContent = `Score: — / ${total}`;
}
