// Matematyka na czas: proste działania, coraz krótszy czas, 3 życia.
const MATH_ID = "math-sprint";

export function initMath({ esc, onWin, onPractice, isSolved, onOpenDuel }) {
  const host = document.getElementById("view-math");
  if (!host) return;

  let lives = 3;
  let score = 0;
  let correct = 0;
  let limitMs = 11000;
  let deadline = 0;
  let answer = 0;
  let running = false;
  let raf = 0;
  let problemText = "";

  const HEART = [
    [1, 0],
    [2, 0],
    [4, 0],
    [5, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
    [4, 1],
    [5, 1],
    [6, 1],
    [0, 2],
    [1, 2],
    [2, 2],
    [3, 2],
    [4, 2],
    [5, 2],
    [6, 2],
    [1, 3],
    [2, 3],
    [3, 3],
    [4, 3],
    [5, 3],
    [2, 4],
    [3, 4],
    [4, 4],
    [3, 5],
  ];
  const heart = (alive) =>
    `<svg class="px-heart ${alive ? "on" : "off"}" viewBox="0 0 7 6" aria-hidden="true">${HEART.map(
      ([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1"/>`,
    ).join("")}</svg>`;

  const paint = () => {
    const solved = isSolved(MATH_ID);
    host.innerHTML = `
      <div class="card math-card">
        <div class="row">
          <div>
            <span class="badge">Matematyka</span>
            <h2>Na czas</h2>
            <p class="muted">Policz zanim pasek dojdzie do zera. Pomyłka albo czas zabiera życie. Działania robią się trudniejsze, a zegar krótszy.</p>
          </div>
          <div class="math-meta">
            <div class="hearts" aria-label="Życia: ${lives} z 3">${[0, 1, 2].map((i) => heart(i < lives)).join("")}</div>
            <div class="chip">Wynik <span id="math-score">${score}</span></div>
          </div>
        </div>
        <p id="math-rank-note" class="lock-note">${
          solved
            ? "Pierwsze podejście jest już w rankingu. Możesz grać dalej, ale kolejne razy są tylko treningiem."
            : "Do rankingu wchodzi tylko pierwsze ukończone podejście. Im dalej zajdziesz, tym więcej punktów."
        }</p>
        <div id="math-stage" class="math-stage">
          <div id="math-eq" class="math-eq">${running ? esc(problemText) : "Gotowy?"}</div>
          <div class="math-bar" aria-hidden="true"><span id="math-bar"></span></div>
          <form id="math-form" class="row math-form">
            <input id="math-in" type="number" inputmode="numeric" placeholder="Wynik" autocomplete="off" ${running ? "" : "disabled"} />
            <button id="math-go" class="btn pri" type="${running ? "submit" : "button"}">${running ? "Sprawdź" : "Start"}</button>
          </form>
          <p id="math-status" class="muted"></p>
        </div>
      </div>
    `;
    const go = host.querySelector("#math-go");
    const form = host.querySelector("#math-form");
    if (!running) {
      go.addEventListener("click", start);
    } else {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const raw = host.querySelector("#math-in").value.trim();
        if (raw === "" || Number.isNaN(Number(raw))) return;
        if (Number(raw) === answer) hit();
        else miss();
      });
      host.querySelector("#math-in").focus();
    }
  };

  const level = () => 1 + Math.floor(correct / 3);

  const roll = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  const nextProblem = () => {
    const lv = level();
    let text = "";
    let value = 0;
    if (lv <= 1) {
      const a = roll(1, 9);
      const b = roll(1, 9);
      if (Math.random() < 0.5) {
        text = `${a} + ${b}`;
        value = a + b;
      } else {
        const x = Math.max(a, b);
        const y = Math.min(a, b);
        text = `${x} − ${y}`;
        value = x - y;
      }
    } else if (lv === 2) {
      const a = roll(4, 20);
      const b = roll(3, 18);
      if (Math.random() < 0.55) {
        text = `${a} + ${b}`;
        value = a + b;
      } else {
        text = `${a + b} − ${b}`;
        value = a;
      }
    } else if (lv === 3) {
      const a = roll(2, 9);
      const b = roll(2, 9);
      text = `${a} × ${b}`;
      value = a * b;
    } else if (lv === 4) {
      const b = roll(2, 9);
      const q = roll(2, 12);
      if (Math.random() < 0.5) {
        text = `${b * q} ÷ ${b}`;
        value = q;
      } else {
        const a = roll(2, 12);
        text = `${a} × ${b}`;
        value = a * b;
      }
    } else {
      const a = roll(3, 12);
      const b = roll(3, 9);
      // wynik nie może być ujemny: klawiatura numeryczna na iPhonie nie ma minusa
      const c = roll(2, Math.min(15, a * b));
      if (Math.random() < 0.5) {
        text = `${a} × ${b} + ${c}`;
        value = a * b + c;
      } else {
        text = `${a} × ${b} − ${c}`;
        value = a * b - c;
      }
    }
    problemText = text;
    answer = value;
    limitMs = Math.max(2200, Math.round(11000 * Math.pow(0.9, correct)));
    deadline = performance.now() + limitMs;
    const eq = host.querySelector("#math-eq");
    const input = host.querySelector("#math-in");
    if (eq) eq.textContent = problemText;
    if (input) {
      input.value = "";
      input.focus();
    }
    const scoreEl = host.querySelector("#math-score");
    if (scoreEl) scoreEl.textContent = String(score);
  };

  const stopLoop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  const loop = () => {
    const bar = host.querySelector("#math-bar");
    const left = deadline - performance.now();
    if (bar) bar.style.transform = `scaleX(${Math.max(0, left / limitMs)})`;
    if (left <= 0) {
      miss();
      return;
    }
    raf = requestAnimationFrame(loop);
  };

  const start = () => {
    stopLoop();
    lives = 3;
    score = 0;
    correct = 0;
    running = true;
    paint();
    nextProblem();
    raf = requestAnimationFrame(loop);
  };

  const hit = () => {
    const remain = Math.max(0, deadline - performance.now());
    const speed = remain / limitMs;
    const lv = level();
    score += Math.round(6 + lv * 5 + speed * (6 + lv * 2));
    correct += 1;
    nextProblem();
  };

  const miss = () => {
    stopLoop();
    const missed = `${problemText} = ${answer}`;
    lives -= 1;
    if (lives <= 0) {
      running = false;
      finish();
      return;
    }
    paint();
    nextProblem();
    const status = host.querySelector("#math-status");
    if (status) status.textContent = `Pudło. ${missed}. Zostało żyć: ${lives}.`;
    raf = requestAnimationFrame(loop);
  };

  const finish = () => {
    stopLoop();
    running = false;
    const gained = score;
    paint();
    const eq = host.querySelector("#math-eq");
    const status = host.querySelector("#math-status");
    const go = host.querySelector("#math-go");
    const stage = host.querySelector("#math-stage");
    if (eq) eq.textContent = gained ? `Koniec · ${gained} pkt` : "Koniec";
    if (go) go.textContent = "Jeszcze raz";
    if (onOpenDuel && stage && !stage.querySelector("[data-math-duel]")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn alt";
      btn.dataset.mathDuel = "1";
      btn.style.marginTop = "10px";
      btn.textContent = "Rzuć wyzwanie znajomemu (1v1)";
      btn.addEventListener("click", () => onOpenDuel("mat-ma"));
      stage.appendChild(btn);
    }
    if (gained <= 0) {
      if (status) status.textContent = "Zero punktów — to podejście się nie liczy. Spróbuj od nowa.";
      return;
    }
    if (isSolved(MATH_ID)) {
      onPractice(
        `Trening: ${gained} pkt. Do rankingu weszło tylko pierwsze podejście.`,
      );
      if (status) status.textContent = "Trening zapisany tylko na tym ekranie.";
      return;
    }
    onWin(MATH_ID, "Matematyka na czas", gained);
    if (status) status.textContent = "To podejście idzie do rankingu.";
  };

  paint();
}
