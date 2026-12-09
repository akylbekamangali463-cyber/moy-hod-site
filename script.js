const pieceGlyphs = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
const files = 'abcdefgh';

function drawBoard(board, position, marked = []) {
  const squares = document.createDocumentFragment();
  position.split('/').forEach((rank, row) => {
    const pieces = rank.replace(/[1-8]/g, (count) => '.'.repeat(Number(count)));
    Array.from(pieces).forEach((piece, column) => {
      const square = document.createElement('span');
      const glyph = pieceGlyphs[piece.toLowerCase()];
      const coordinate = files[column] + (8 - row);
      square.className = 'square';
      square.classList.toggle('dark', (row + column) % 2 === 1);
      square.classList.toggle('marked', marked.includes(coordinate));
      square.classList.toggle('light-piece', Boolean(glyph) && piece === piece.toUpperCase());
      square.textContent = glyph || '';
      square.setAttribute('aria-hidden', 'true');
      squares.append(square);
    });
  });
  board.replaceChildren(squares);
}

drawBoard(document.querySelector('#hero-board'), 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R');

const positions = [
  {
    fen: '4k2r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4',
    marked: [],
    caption: 'После 15…Nxd7 по линии d между белой ладьёй и полем d8 стоит чёрный конь.'
  },
  {
    fen: '1Q2k2r/p2n1ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4',
    marked: ['b3', 'b8'],
    caption: '16. Qb8+ — ферзь даёт шах с b8. Взять его конём — единственный способ снять шах.'
  },
  {
    fen: '1n2k2r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4',
    marked: ['d7', 'b8'],
    caption: '16…Nxb8 — конь забирает ферзя и освобождает линию d.'
  },
  {
    fen: '1n1Rk2r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2K5',
    marked: ['d1', 'd8'],
    caption: '17. Rd8# — ладья даёт мат с d8. Слон защищает ладью и держит поле e7.'
  }
];

const gameBoard = document.querySelector('#game-board');
const gameCaption = document.querySelector('#game-caption');
const previousMove = document.querySelector('#previous-move');
const nextMove = document.querySelector('#next-move');
let moveIndex = 0;

function showMove() {
  const { fen, marked, caption } = positions[moveIndex];
  drawBoard(gameBoard, fen, marked);
  gameBoard.setAttribute('aria-label', 'Оперная партия. ' + caption);
  gameCaption.textContent = caption;
  previousMove.disabled = moveIndex === 0;
  nextMove.disabled = moveIndex === positions.length - 1;
}

previousMove.addEventListener('click', () => {
  moveIndex -= 1;
  showMove();
  if (previousMove.disabled) nextMove.focus();
});
nextMove.addEventListener('click', () => {
  moveIndex += 1;
  showMove();
  if (nextMove.disabled) previousMove.focus();
});
showMove();

const questions = [
  {
    title: 'С какой страной обычно связывают чатурангу?',
    options: ['Франция', 'Индия', 'Англия'],
    correct: 1,
    explanation: 'Чатурангу считают одним из ранних предшественников шахмат и связывают с Индией.'
  },
  {
    title: 'Ходы каких фигур существенно изменились в конце XV века?',
    options: ['Ферзя и слона', 'Ладьи и коня', 'Короля и пешки'],
    correct: 0,
    explanation: 'Ферзь и слон получили дальние ходы, которые ускорили развитие атак.'
  },
  {
    title: 'Кто стал первым официальным чемпионом мира?',
    options: ['Гарри Каспаров', 'Пол Морфи', 'Вильгельм Стейниц'],
    correct: 2,
    explanation: 'Стейниц победил Цукерторта в матче 1886 года.'
  },
  {
    title: 'Как Морфи освободил линию d в Оперной партии?',
    options: ['Пожертвовал ферзя на b8', 'Передвинул пешку на d4', 'Сделал рокировку'],
    correct: 0,
    explanation: 'После шаха ферзём конь ушёл с d7 на b8, и белая ладья поставила мат.'
  },
  {
    title: 'В каком году Deep Blue выиграл матч у Каспарова?',
    options: ['1924', '1996', '1997'],
    correct: 2,
    explanation: 'Каспаров выиграл первую встречу в 1996 году, а Deep Blue взял реванш в 1997-м.'
  }
];

const quiz = document.querySelector('#quiz-content');
const progress = document.querySelector('#quiz-progress');
const questionTitle = document.querySelector('#quiz-question');
const options = document.querySelector('#quiz-options');
const feedback = document.querySelector('#quiz-feedback');
const continueButton = document.querySelector('#quiz-next');
let questionIndex = 0;
let score = 0;

function showQuestion() {
  const question = questions[questionIndex];
  progress.textContent = 'Вопрос ' + (questionIndex + 1) + ' из ' + questions.length;
  questionTitle.textContent = question.title;
  feedback.textContent = '';
  continueButton.hidden = true;
  options.replaceChildren();
  question.options.forEach((label, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button';
    button.textContent = label;
    button.addEventListener('click', () => gradeAnswer(question, index));
    options.append(button);
  });
}

function gradeAnswer(question, choice) {
  const correct = choice === question.correct;
  if (correct) score += 1;
  Array.from(options.children).forEach((button, index) => {
    button.disabled = true;
    if (index === question.correct) button.dataset.outcome = 'correct';
    else if (index === choice) button.dataset.outcome = 'incorrect';
  });
  feedback.textContent = (correct ? 'Верно! ' : 'Ответ: ' + question.options[question.correct] + '. ') + question.explanation;
  continueButton.textContent = questionIndex === questions.length - 1 ? 'Показать результат' : 'Следующий вопрос';
  continueButton.hidden = false;
  continueButton.focus();
}

continueButton.addEventListener('click', () => {
  if (questionIndex === questions.length) {
    questionIndex = 0;
    score = 0;
    showQuestion();
  } else {
    questionIndex += 1;
    if (questionIndex < questions.length) {
      showQuestion();
    } else {
      progress.textContent = 'Викторина завершена';
      questionTitle.textContent = 'Правильных ответов — ' + score + ' из ' + questions.length;
      options.replaceChildren();
      feedback.textContent = '';
      continueButton.textContent = 'Пройти ещё раз';
    }
  }
  questionTitle.focus();
});

showQuestion();
quiz.hidden = false;
