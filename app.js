        import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

        /* =====================================================================
           0. KONFIGURACJA SUPABASE
        ===================================================================== */
        const SUPABASE_URL = 'https://vylogarnwfjresndekej.supabase.co';
        const SUPABASE_ANON_KEY = 'sb_publishable_uFcJJW0tv-QozDZzxNbFgw_BWPX2bdL';

        let supabaseEnabled = false;
        let supabase = null;
        let currentUser = null;
        let userProfile = { displayName: 'Gość', email: '', streak: 0, points: 0, solvedCount: 0, solvedIds: [] };
        let authMode = 'login';
        let allPuzzles = [];
        let rankingData = [];

        try {
            if (SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('TWOJ-PROJEKT')) {
                supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
                supabaseEnabled = true;
            }
        } catch (err) {
            console.warn('Supabase niedostępny, działam w trybie lokalnym:', err);
        }

        /* =====================================================================
           1. DOMYŚLNE KRZYŻÓWKI (FALLBACK / SEED)
        ===================================================================== */
        const DEFAULT_PUZZLES = [
            {
                id: 'default-lalka',
                title: 'Lalka – Bolesław Prus',
                theme: 'Język polski',
                dayLabel: 'Zestaw 1',
                summary: 'Najważniejsze postacie i motywy z „Lalki”.',
                rows: 9,
                cols: 9,
                words: [
                    { answer: 'WOKULSKI', clue: 'Główny bohater, kupiec zakochany w Izabeli', row: 1, col: 0, dir: 'across' },
                    { answer: 'IZABELA', clue: 'Arystokratka z rodu Łęckich', row: 0, col: 4, dir: 'down' },
                    { answer: 'RZEPCZYK', clue: 'Błędny trop – nie, to przyjaciel subiekt (Ignacy...)', row: 4, col: 1, dir: 'across' },
                    { answer: 'PARYŻ', clue: 'Miasto, w którym Stanisław robi interesy i poznaje Geista', row: 3, col: 7, dir: 'down' }
                ].filter(w => w.answer !== 'RZEPCZYK')
            },
            {
                id: 'default-dziady',
                title: 'Dziady cz. III – A. Mickiewicz',
                theme: 'Język polski',
                dayLabel: 'Zestaw 2',
                summary: 'Bohaterowie i symbole romantycznego dramatu.',
                rows: 9,
                cols: 9,
                words: [
                    { answer: 'KONRAD', clue: 'Nowe imię Gustawa w celi bazylianów', row: 2, col: 1, dir: 'across' },
                    { answer: 'PIOTR', clue: 'Pokorny ksiądz, który miał profetyczne widzenie', row: 0, col: 4, dir: 'down' },
                    { answer: 'SEN', clue: 'Widzenie senatora Nowosilcowa', row: 5, col: 2, dir: 'across' },
                    { answer: 'WILNO', clue: 'Miasto, w którym rozgrywa się akcja dramatu', row: 4, col: 6, dir: 'down' }
                ]
            },
            {
                id: 'default-wesele',
                title: 'Wesele – S. Wyspiański',
                theme: 'Język polski',
                dayLabel: 'Zestaw 3',
                summary: 'Bronowicka chata, zjawy i symbole narodowe.',
                rows: 9,
                cols: 9,
                words: [
                    { answer: 'CHOCHOŁ', clue: 'Słomiana otulina róży, prowadzi finałowy taniec', row: 2, col: 1, dir: 'across' },
                    { answer: 'RÓG', clue: 'Złoty przedmiot, który zgubił Jasiek', row: 4, col: 3, dir: 'across' },
                    { answer: 'WERNYHORA', clue: 'Mityczny wieszcz z Ukrainy', row: 0, col: 5, dir: 'down' },
                    { answer: 'POETA', clue: 'Młodopolski artysta (wzór: Kazimierz Przerwa-Tetmajer)', row: 6, col: 1, dir: 'across' }
                ]
            }
        ];

        allPuzzles = [...DEFAULT_PUZZLES];

        /* =====================================================================
           2. STAN GRY
        ===================================================================== */
        let currentPuzzleIndex = 0;
        let currentPuzzle = allPuzzles[0];
        let gridState = [];
        let activeCell = { row: 0, col: 0 };
        let activeDir = 'across';
        let solvedSet = new Set();

        function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

        function showToast(msg) {
            const toast = document.getElementById('toast');
            toast.textContent = msg;
            toast.classList.remove('opacity-0');
            setTimeout(() => toast.classList.add('opacity-0'), 2800);
        }

        function switchTab(tabName) {
            document.querySelectorAll('.tab-view').forEach(el => el.classList.add('hidden'));
            const target = document.getElementById('view-' + tabName);
            if (target) target.classList.remove('hidden');

            document.querySelectorAll('.nav-tab').forEach(btn => {
                if (btn.dataset.tab === tabName) {
                    btn.className = 'nav-tab active';
                } else {
                    btn.className = 'nav-tab';
                }
            });
        }

        /* =====================================================================
           3. INICJALIZACJA APLIKACJI I SUPABASE
        ===================================================================== */
        async function initApp() {
            renderOnscreenKeyboard();
            bindEvents();
            renderPuzzleSelector();
            loadPuzzle(0);

            if (supabaseEnabled) {
                try {
                    const { data: { session } } = await supabase.auth.getSession();
                    currentUser = session?.user || null;
                    if (currentUser) {
                        await loadUserProfile(currentUser);
                    }
                    await fetchPuzzles();
                    await fetchRanking();
                    updateAuthUI();

                    supabase.auth.onAuthStateChange(async (_event, session) => {
                        currentUser = session?.user || null;
                        if (currentUser) {
                            await loadUserProfile(currentUser);
                        } else {
                            userProfile = { displayName: 'Gość', email: '', streak: 0, points: 0, solvedCount: 0, solvedIds: [] };
                        }
                        updateAuthUI();
                        renderRanking();
                    });
                } catch (err) {
                    console.warn('Błąd inicjalizacji Supabase:', err);
                    updateAuthUI();
                    renderRanking();
                }
            } else {
                updateAuthUI();
                renderRanking();
            }
        }

        async function loadUserProfile(user) {
            if (!supabase || !user) return;
            try {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();

                if (data) {
                    userProfile = {
                        uid: data.id,
                        displayName: data.display_name,
                        email: data.email || user.email || '',
                        streak: data.streak || 0,
                        points: data.points || 0,
                        solvedCount: data.solved_count || 0,
                        solvedIds: Array.isArray(data.solved_ids) ? data.solved_ids : []
                    };
                } else if (error && error.code === 'PGRST116') {
                    const defaultName = user.user_metadata?.display_name || (user.email ? user.email.split('@')[0] : 'Uczeń');
                    userProfile = {
                        uid: user.id,
                        displayName: defaultName,
                        email: user.email || '',
                        streak: 0,
                        points: 0,
                        solvedCount: 0,
                        solvedIds: []
                    };
                    await supabase.from('profiles').insert({
                        id: user.id,
                        display_name: defaultName,
                        email: user.email || '',
                        streak: 0,
                        points: 0,
                        solved_count: 0,
                        solved_ids: []
                    });
                }
            } catch (err) {
                console.error('Błąd ładowania profilu:', err);
            }
            updateStreakDisplay();
        }

        async function fetchPuzzles() {
            if (!supabase) return;
            try {
                const { data, error } = await supabase
                    .from('puzzles')
                    .select('*')
                    .order('created_at', { ascending: true });
                if (error) throw error;

                const dbPuzzles = (data || []).map(p => ({
                    id: p.id,
                    title: p.title,
                    theme: p.theme || 'Język polski',
                    dayLabel: p.day_label || 'Codzienny',
                    publishDate: p.publish_date,
                    summary: p.summary,
                    rows: p.rows || 9,
                    cols: p.cols || 9,
                    words: p.words || []
                }));

                allPuzzles = [...DEFAULT_PUZZLES, ...dbPuzzles.filter(p => !p.publishDate || p.publishDate <= warsawToday())];
                renderPuzzleSelector();
                if (currentPuzzleIndex >= allPuzzles.length) {
                    loadPuzzle(0);
                }
            } catch (err) {
                console.error('Błąd pobierania krzyżówek:', err);
            }
        }

        let rankingPeriod = 'all';
        async function fetchRanking() {
            if (!supabase) return;
            try {
                const { data, error } = await supabase.rpc('get_ranking', { period: rankingPeriod });
                if (error) throw error;
                rankingData = (data || []).map(d => ({
                    uid: d.id, displayName: d.display_name, streak: d.streak || 0,
                    solvedCount: Number(d.solved_count) || 0, points: Number(d.points) || 0
                }));
                renderRanking();
            } catch (err) {
                console.error('Błąd pobierania rankingu:', err);
            }
        }

        function updateStreakDisplay() {
            document.getElementById('streak-display').textContent = userProfile.streak || 0;
        }

        function updateAuthUI() {
            const isRegistered = !!currentUser;
            const headerLabel = document.getElementById('header-user-label');
            const authCard = document.getElementById('auth-card');
            const profileCard = document.getElementById('profile-card');

            if (isRegistered) {
                headerLabel.textContent = userProfile.displayName;
                authCard.classList.add('hidden');
                profileCard.classList.remove('hidden');
                document.getElementById('profile-name').textContent = userProfile.displayName;
                document.getElementById('profile-email').textContent = userProfile.email || currentUser.email;
                document.getElementById('profile-avatar').textContent = (userProfile.displayName || 'U').charAt(0).toUpperCase();
                document.getElementById('profile-streak').textContent = userProfile.streak || 0;
                document.getElementById('profile-points').textContent = userProfile.points || 0;
                document.getElementById('profile-solved').textContent = userProfile.solvedCount || 0;
            } else {
                headerLabel.textContent = 'Gość';
                authCard.classList.remove('hidden');
                profileCard.classList.add('hidden');
            }
            updateStreakDisplay();
        }

        /* =====================================================================
           4. RENDEROWANIE KRZYŻÓWKI
        ===================================================================== */
        function renderPuzzleSelector() {
            const sel = document.getElementById('puzzle-selector');
            sel.innerHTML = '';
            allPuzzles.forEach((p, idx) => {
                const opt = document.createElement('option');
                opt.value = idx;
                opt.textContent = `${p.dayLabel || 'Zestaw ' + (idx + 1)} – ${p.title}`;
                sel.appendChild(opt);
            });
            sel.value = currentPuzzleIndex;
        }

        function loadPuzzle(index) {
            currentPuzzleIndex = index;
            currentPuzzle = allPuzzles[index] || allPuzzles[0];
            if (!currentPuzzle) return;

            document.getElementById('puzzle-badge').textContent = currentPuzzle.dayLabel || 'Codzienny';
            document.getElementById('puzzle-title').textContent = currentPuzzle.title;
            document.getElementById('puzzle-summary').textContent = currentPuzzle.summary || '';

            const rows = currentPuzzle.rows || 9;
            const cols = currentPuzzle.cols || 9;
            gridState = Array.from({ length: rows }, () =>
                Array.from({ length: cols }, () => ({ letter: null, user: '', num: null, words: [] }))
            );

            let clueNum = 1;
            const numberedStarts = {};
            (currentPuzzle.words || []).forEach((w, wIdx) => {
                const word = (w.answer || '').toUpperCase().trim();
                const startKey = `${w.row}-${w.col}`;
                if (!numberedStarts[startKey]) {
                    numberedStarts[startKey] = clueNum++;
                }
                w.number = numberedStarts[startKey];
                gridState[w.row][w.col].num = w.number;

                for (let i = 0; i < word.length; i++) {
                    const r = w.dir === 'across' ? w.row : w.row + i;
                    const c = w.dir === 'across' ? w.col + i : w.col;
                    if (r < rows && c < cols) {
                        gridState[r][c].letter = word[i];
                        gridState[r][c].words.push(wIdx);
                    }
                }
            });

            renderGrid();
            renderClues();
            updateProgress();
            const firstWord = (currentPuzzle.words || [])[0];
            if (firstWord) {
                activeCell = { row: firstWord.row, col: firstWord.col };
                activeDir = firstWord.dir;
                highlightSelection();
            }
        }

        function renderGrid() {
            const container = document.getElementById('crossword-grid');
            const rows = currentPuzzle.rows || 9;
            const cols = currentPuzzle.cols || 9;
            container.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
            container.innerHTML = '';

            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const cellData = gridState[r][c];
                    const div = document.createElement('div');
                    div.dataset.row = r;
                    div.dataset.col = c;

                    if (cellData.letter === null) {
                        div.className = 'blk';
                    } else {
                        div.className = 'crossword-cell';
                        if (cellData.num) {
                            const numSpan = document.createElement('span');
                            numSpan.className = 'num';
                            numSpan.textContent = cellData.num;
                            div.appendChild(numSpan);
                        }
                        const input = document.createElement('input');
                        input.type = 'text';
                        input.maxLength = 1;
                        input.readOnly = true;
                        input.value = cellData.user;
                        input.className = 'cell-in';
                        div.appendChild(input);

                        div.addEventListener('click', () => handleCellClick(r, c));
                    }
                    container.appendChild(div);
                }
            }
        }

        function renderClues() {
            const acrossEl = document.getElementById('clues-across');
            const downEl = document.getElementById('clues-down');
            acrossEl.innerHTML = '';
            downEl.innerHTML = '';

            (currentPuzzle.words || []).forEach(w => {
                const li = document.createElement('li');
                li.className = 'clue';
                li.innerHTML = `<b>${w.number}.</b> ${esc(w.clue)}`;
                li.addEventListener('click', () => {
                    activeCell = { row: w.row, col: w.col };
                    activeDir = w.dir;
                    highlightSelection();
                });
                if (w.dir === 'across') acrossEl.appendChild(li);
                else downEl.appendChild(li);
            });
        }

        function getActiveWord() {
            const words = currentPuzzle.words || [];
            return words.find(w => {
                const len = (w.answer || '').length;
                if (w.dir !== activeDir) return false;
                if (w.dir === 'across') {
                    return activeCell.row === w.row && activeCell.col >= w.col && activeCell.col < w.col + len;
                } else {
                    return activeCell.col === w.col && activeCell.row >= w.row && activeCell.row < w.row + len;
                }
            }) || words.find(w => {
                const len = (w.answer || '').length;
                if (w.dir === 'across') {
                    return activeCell.row === w.row && activeCell.col >= w.col && activeCell.col < w.col + len;
                } else {
                    return activeCell.col === w.col && activeCell.row >= w.row && activeCell.row < w.row + len;
                }
            });
        }

        function handleCellClick(r, c) {
            if (activeCell.row === r && activeCell.col === c) {
                activeDir = activeDir === 'across' ? 'down' : 'across';
            }
            activeCell = { row: r, col: c };
            const activeWord = getActiveWord();
            if (activeWord) activeDir = activeWord.dir;
            highlightSelection();
        }

        function highlightSelection() {
            document.querySelectorAll('.crossword-cell').forEach(el => {
                el.classList.remove('active-word', 'active-cell');
            });

            const activeWord = getActiveWord();
            if (activeWord) {
                document.getElementById('active-clue-label').textContent =
                    `${activeWord.number}. ${activeWord.dir === 'across' ? 'Poziomo' : 'Pionowo'}`;
                document.getElementById('active-clue-text').textContent = activeWord.clue;

                for (let i = 0; i < activeWord.answer.length; i++) {
                    const r = activeWord.dir === 'across' ? activeWord.row : activeWord.row + i;
                    const c = activeWord.dir === 'across' ? activeWord.col + i : activeWord.col;
                    const cell = document.querySelector(`.crossword-cell[data-row="${r}"][data-col="${c}"]`);
                    if (cell) cell.classList.add('active-word');
                }
            }

            const cur = document.querySelector(`.crossword-cell[data-row="${activeCell.row}"][data-col="${activeCell.col}"]`);
            if (cur) cur.classList.add('active-cell');
        }

        function handleLetterInput(letter) {
            const cell = gridState[activeCell.row]?.[activeCell.col];
            if (!cell || cell.letter === null) return;

            cell.user = letter.toUpperCase();
            const domCell = document.querySelector(`.crossword-cell[data-row="${activeCell.row}"][data-col="${activeCell.col}"]`);
            if (domCell) {
                domCell.classList.remove('wrong', 'correct');
                const input = domCell.querySelector('input');
                if (input) input.value = cell.user;
            }

            moveCursor(1);
            updateProgress();
        }

        function handleBackspace() {
            const cell = gridState[activeCell.row]?.[activeCell.col];
            if (!cell || cell.letter === null) return;

            if (cell.user) {
                cell.user = '';
                const domCell = document.querySelector(`.crossword-cell[data-row="${activeCell.row}"][data-col="${activeCell.col}"]`);
                if (domCell) {
                    domCell.classList.remove('wrong', 'correct');
                    domCell.querySelector('input').value = '';
                }
            } else {
                moveCursor(-1);
            }
            updateProgress();
        }

        function moveCursor(step) {
            const nr = activeDir === 'down' ? activeCell.row + step : activeCell.row;
            const nc = activeDir === 'across' ? activeCell.col + step : activeCell.col;
            if (gridState[nr]?.[nc]?.letter !== null && gridState[nr]?.[nc] !== undefined) {
                activeCell = { row: nr, col: nc };
                highlightSelection();
            }
        }

        function updateProgress() {
            let total = 0, filled = 0;
            gridState.forEach(row => row.forEach(cell => {
                if (cell.letter !== null) {
                    total++;
                    if (cell.user) filled++;
                }
            }));
            const pct = total ? Math.round((filled / total) * 100) : 0;
            document.getElementById('progress-badge').textContent = `${pct}%`;
        }

        async function checkAnswers() {
            let allCorrect = true;
            let total = 0;
            gridState.forEach((row, r) => row.forEach((cell, c) => {
                if (cell.letter !== null) {
                    total++;
                    const domCell = document.querySelector(`.crossword-cell[data-row="${r}"][data-col="${c}"]`);
                    domCell.classList.remove('correct', 'wrong');
                    if (cell.user === cell.letter) {
                        domCell.classList.add('correct');
                    } else {
                        allCorrect = false;
                        if (cell.user) domCell.classList.add('wrong');
                    }
                }
            }));

            if (allCorrect && total > 0) {
                const winModal = document.getElementById('win-modal');
                winModal.classList.remove('hidden');
                winModal.classList.add('flex');

                if (!userProfile.solvedIds.includes(currentPuzzle.id)) {
                    userProfile.streak = (userProfile.streak || 0) + 1;
                    userProfile.points = (userProfile.points || 0) + 100;
                    userProfile.solvedCount = (userProfile.solvedCount || 0) + 1;
                    userProfile.solvedIds = [...(userProfile.solvedIds || []), currentPuzzle.id];
                    updateStreakDisplay();

                    if (supabaseEnabled && supabase && currentUser) {
                        try {
                            const { error: rpcErr } = await supabase.rpc('record_solve', { p_puzzle_id: String(currentPuzzle.id) });
                            if (rpcErr) throw rpcErr;
                            await fetchRanking();
                        } catch (err) {
                            console.error('Błąd zapisu wyniku:', err);
                        }
                    }
                }
            } else {
                showToast('Są jeszcze błędy lub puste pola. Powodzenia!');
            }
        }

        function renderOnscreenKeyboard() {
            const rows = [
                ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
                ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
                ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '←'],
                ['Ą', 'Ć', 'Ę', 'Ł', 'Ń', 'Ó', 'Ś', 'Ź', 'Ż']
            ];
            const kb = document.getElementById('onscreen-keyboard');
            kb.innerHTML = '';
            rows.forEach(row => {
                const rowDiv = document.createElement('div');
                rowDiv.className = 'kb-row';
                row.forEach(key => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.textContent = key;
                    btn.className = 'kb-key';
                    btn.addEventListener('click', () => {
                        if (key === '←') handleBackspace();
                        else handleLetterInput(key);
                    });
                    rowDiv.appendChild(btn);
                });
                kb.appendChild(rowDiv);
            });
        }

        /* =====================================================================
           5. RANKING
        ===================================================================== */
        const TIERS = [
            { max: 3, cls: 'gold', name: 'Kujony' },
            { max: 10, cls: 'silver', name: 'Prymusi' },
            { max: 20, cls: 'bronze', name: 'Naukowcy' },
            { max: 99, cls: 'plain', name: 'Ławkowicze' }
        ];
        function renderRanking() {
            const box = document.getElementById('ranking-list');
            box.innerHTML = '';
            if (!rankingData.length) {
                box.innerHTML = '<p class="empty">Nikt jeszcze nie zdobył punktów w tym okresie. Bądź pierwszy.</p>';
                return;
            }
            let last = null;
            rankingData.forEach((p, i) => {
                const ti = TIERS.findIndex(t => i < t.max), t = TIERS[ti];
                if (t !== last) {
                    last = t;
                    const from = (TIERS[ti - 1]?.max || 0) + 1;
                    const h = document.createElement('div');
                    h.className = 'tier ' + t.cls;
                    h.innerHTML = `${t.name}<small>${t.max >= 99 ? from + '+' : (from === t.max ? from : from + '–' + t.max)}</small>`;
                    box.appendChild(h);
                }
                const r = document.createElement('div');
                r.className = 'rk ' + t.cls + (currentUser && p.uid === currentUser.id ? ' me' : '');
                r.innerHTML = `<b class="n">${i + 1}</b><span>${esc(p.displayName)}</span><small>${p.solvedCount} krzyżówek</small><span class="pts">${p.points}</span>`;
                box.appendChild(r);
            });
        }

        /* =====================================================================
           6. ZDARZENIA (EVENTS)
        ===================================================================== */
        function bindEvents() {
            document.querySelectorAll('.nav-tab').forEach(btn => {
                btn.addEventListener('click', () => switchTab(btn.dataset.tab));
            });

            document.getElementById('puzzle-selector').addEventListener('change', e => {
                loadPuzzle(parseInt(e.target.value, 10));
            });

            document.getElementById('btn-check').addEventListener('click', checkAnswers);

            document.getElementById('btn-hint').addEventListener('click', () => {
                const cell = gridState[activeCell.row]?.[activeCell.col];
                if (cell && cell.letter !== null) {
                    handleLetterInput(cell.letter);
                    showToast('Odkryto jedną literę!');
                }
            });

            document.getElementById('btn-clear').addEventListener('click', () => {
                loadPuzzle(currentPuzzleIndex);
                showToast('Wyczyszczono krzyżówkę.');
            });

            document.addEventListener('keydown', e => {
                if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
                if (document.getElementById('view-game').classList.contains('hidden')) return;

                if (e.key === 'Backspace') {
                    e.preventDefault();
                    handleBackspace();
                } else if (/^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]$/.test(e.key)) {
                    handleLetterInput(e.key);
                }
            });

            document.getElementById('btn-close-win').addEventListener('click', () => {
                document.getElementById('win-modal').classList.add('hidden');
                document.getElementById('win-modal').classList.remove('flex');
            });

            document.getElementById('btn-share-result').addEventListener('click', () => {
                const text = `Rozwiązałem krzyżówkę „${currentPuzzle.title}” na Ostatniej Ławce! Seria: ${userProfile.streak}`;
                const el = document.createElement('textarea');
                el.value = text;
                document.body.appendChild(el);
                el.select();
                document.execCommand('copy');
                document.body.removeChild(el);
                showToast('Skopiowano wynik do schowka!');
            });

            document.getElementById('btn-refresh-ranking').addEventListener('click', async () => {
                if (supabaseEnabled) await fetchRanking();
                else renderRanking();
                showToast('Ranking odświeżony!');
            });

            // Logowanie / Rejestracja
            document.getElementById('tab-login').addEventListener('click', () => {
                authMode = 'login';
                document.getElementById('tab-login').className = 'tab on';
                document.getElementById('tab-register').className = 'tab';
                document.getElementById('auth-nick-wrapper').classList.add('hidden');
                document.getElementById('auth-submit-btn').textContent = 'Zaloguj się';
            });

            document.getElementById('tab-register').addEventListener('click', () => {
                authMode = 'register';
                document.getElementById('tab-register').className = 'tab on';
                document.getElementById('tab-login').className = 'tab';
                document.getElementById('auth-nick-wrapper').classList.remove('hidden');
                document.getElementById('auth-submit-btn').textContent = 'Załóż konto';
            });

            document.getElementById('auth-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                if (!supabaseEnabled || !supabase) {
                    showToast('Wklej SUPABASE_URL i SUPABASE_ANON_KEY w kodzie.');
                    return;
                }
                const email = document.getElementById('auth-email').value.trim();
                const pass = document.getElementById('auth-password').value;
                const nick = document.getElementById('auth-nick').value.trim() || email.split('@')[0];

                try {
                    if (authMode === 'register') {
                        const { data, error } = await supabase.auth.signUp({
                            email,
                            password: pass,
                            options: { data: { display_name: nick } }
                        });
                        if (error) throw error;
                        
                        showToast('Konto utworzone! Sprawdź e-mail lub zaloguj się.');
                    } else {
                        const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
                        if (error) throw error;
                        showToast('Zalogowano pomyślnie!');
                    }
                } catch (err) {
                    showToast('Błąd: ' + (err.message || 'sprawdź e-mail i hasło.'));
                }
            });

            document.getElementById('btn-logout').addEventListener('click', async () => {
                if (supabaseEnabled && supabase) {
                    await supabase.auth.signOut();
                    showToast('Wylogowano.');
                }
            });
        }

        window.onload = initApp;
    
        /* ===== Okresy rankingu, zakładka admina ===== */
        function warsawToday() { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' }); }

        document.querySelectorAll('#rank-tabs .tab').forEach(b => b.addEventListener('click', () => {
            rankingPeriod = b.dataset.p;
            document.querySelectorAll('#rank-tabs .tab').forEach(x => x.classList.toggle('on', x === b));
            fetchRanking();
        }));

        let adminMod = null, lastUid;
        async function refreshAdmin(user) {
            if ((user?.id || null) === lastUid) return;
            lastUid = user?.id || null;
            let ok = false;
            if (supabase && user) {
                const { data } = await supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
                ok = !!data;
            }
            let btn = document.getElementById('nav-admin');
            if (ok) {
                if (!btn) {
                    btn = document.createElement('button');
                    btn.id = 'nav-admin'; btn.className = 'nav-tab'; btn.dataset.tab = 'admin'; btn.textContent = 'Admin';
                    btn.addEventListener('click', () => switchTab('admin'));
                    document.querySelector('nav').appendChild(btn);
                }
                adminMod = adminMod || await import('./admin.js');
                adminMod.init({ supabase, toast: showToast, esc, onChange: fetchPuzzles });
            } else if (btn) {
                btn.remove();
                document.getElementById('view-admin')?.remove();
                switchTab('game');
            }
        }
        if (supabase) supabase.auth.onAuthStateChange((_e, session) => setTimeout(() => refreshAdmin(session?.user), 0));
