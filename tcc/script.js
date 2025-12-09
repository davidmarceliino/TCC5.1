/* =========================================================
   PORTAL DE PRODUTIVIDADE – TCC
   JS COMPLETO (com Organização Avançada)
   ========================================================= */

/* ---------- UTILS ---------- */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const storage = (key, val = null) => {
    if (val === null) return JSON.parse(localStorage.getItem(key)) || (key.includes('Task') || key.includes('Routine') || key === 'notes' ? {} : []);
    localStorage.setItem(key, JSON.stringify(val));
};

/* =========================================================
   DASHBOARD – TASKS
   ========================================================= */
const TASK_KEY = 'tcc_tasks';
const taskForm = qs('#taskForm');
const taskList = qs('#taskList');

function renderTasks() {
    const tasks = storage(TASK_KEY);
    taskList.innerHTML = tasks.map((t, i) => `
        <li class="task-item" data-index="${i}">
            <div class="task-info">
                <h4>${t.title}</h4>
                <small>${t.topic} • ${t.theme}</small>
            </div>
            <div class="task-actions">
                <button class="btn-edit">Editar</button>
                <button class="btn-delete">Deletar</button>
            </div>
        </li>`).join('');
}
taskForm.addEventListener('submit', e => {
    e.preventDefault();
    const tasks = storage(TASK_KEY);
    tasks.push({
        title: qs('#taskTitle').value.trim(),
        topic: qs('#taskTopic').value.trim(),
        theme: qs('#taskTheme').value.trim()
    });
    storage(TASK_KEY, tasks);
    taskForm.reset();
    renderTasks();
});
taskList.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const index = +btn.closest('.task-item').dataset.index;
    let tasks = storage(TASK_KEY);
    if (btn.classList.contains('btn-delete')) {
        tasks.splice(index, 1);
        storage(TASK_KEY, tasks);
        renderTasks();
    }
    if (btn.classList.contains('btn-edit')) {
        const t = tasks[index];
        const nt = prompt('Novo título:', t.title);
        const np = prompt('Novo tópico:', t.topic);
        const nth = prompt('Novo tema:', t.theme);
        if (nt !== null && np !== null && nth !== null) {
            tasks[index] = { title: nt.trim(), topic: np.trim(), theme: nth.trim() };
            storage(TASK_KEY, tasks);
            renderTasks();
        }
    }
});

/* =========================================================
   DASHBOARD – METAS 30 DIAS
   ========================================================= */
const GOAL_KEY = 'tcc_goals';
const goalsContainer = qs('#goalsContainer');
const addGoalBtn = qs('#addGoalBtn');

const today = new Date();
const year = today.getFullYear();
const month = today.getMonth();
const daysInMonth = new Date(year, month + 1, 0).getDate();

function buildMiniCalendar(doneDays = []) {
    let html = '';
    const firstDay = new Date(year, month, 1).getDay();
    const headers = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
    headers.forEach(h => html += `<div class="d header">${h}</div>`);
    for (let i = 0; i < firstDay; i++) html += '<div class="d"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
        const isDone = doneDays.includes(d);
        html += `<div class="d ${isDone ? 'done' : ''}" data-day="${d}">${d}</div>`;
    }
    return html;
}
function calcProgress(done) {
    return Math.round((done.length / daysInMonth) * 100);
}
function saveGoals(g) { storage(GOAL_KEY, g); }
function renderGoals() {
    const goals = storage(GOAL_KEY);
    goalsContainer.innerHTML = goals.map((g, idx) => {
        const progress = calcProgress(g.done);
        return `
            <div class="goal-card-mini" data-goal="${idx}">
                <div class="goal-header">
                    <input type="text" class="goal-title-input" value="${g.title}" maxlength="20">
                    <span class="goal-actions" title="Excluir meta">🗑️</span>
                </div>
                <div class="mini-calendar">${buildMiniCalendar(g.done)}</div>
                <div class="mini-progress">
                    <span style="width:${progress}%"></span>
                </div>
                <small>${progress}% concluído</small>
            </div>`;
    }).join('');
    attachGoalEvents();
}
function attachGoalEvents() {
    qsa('.goal-card-mini').forEach(card => {
        const idx = +card.dataset.goal;
        const input = qs('.goal-title-input', card);
        input.addEventListener('change', () => {
            const goals = storage(GOAL_KEY);
            goals[idx].title = input.value.trim() || 'Meta';
            saveGoals(goals);
        });
        input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
        qsa('.d:not(.header)', card).forEach(dayEl => {
            dayEl.addEventListener('click', () => {
                const day = +dayEl.dataset.day;
                const goals = storage(GOAL_KEY);
                const done = goals[idx].done;
                if (done.includes(day)) {
                    goals[idx].done = done.filter(d => d !== day);
                } else {
                    goals[idx].done = [...done, day].sort((a, b) => a - b);
                }
                saveGoals(goals);
                renderGoals();
            });
        });
        qs('.goal-actions', card).addEventListener('click', () => {
            if (confirm('Excluir esta meta permanentemente?')) {
                const goals = storage(GOAL_KEY);
                goals.splice(idx, 1);
                saveGoals(goals);
                renderGoals();
            }
        });
    });
}
addGoalBtn.addEventListener('click', () => {
    const goals = storage(GOAL_KEY);
    goals.push({ title: `Meta ${goals.length + 1}`, done: [] });
    saveGoals(goals);
    renderGoals();
});

/* =========================================================
   NAVEGAÇÃO ENTRE PÁGINAS
   ========================================================= */
const menuItems = qsa('.menu-list li[data-page]');
const dashboardArea = qs('#dashboardArea');
const calendarArea = qs('#calendarArea');
const weeklyArea = qs('#weeklyArea');
const notesArea = qs('#notesArea');
const advancedArea = qs('#advancedArea');
const pageTitle = qs('#pageTitle');

function switchPage(page) {
    menuItems.forEach(li => li.classList.remove('active'));
    qs(`[data-page="${page}"]`)?.classList.add('active');

    dashboardArea.classList.remove('active');
    calendarArea.classList.remove('active');
    weeklyArea.classList.remove('active');
    notesArea.classList.remove('active');
    advancedArea.classList.remove('active');

    if (page === 'dashboard') {
        dashboardArea.classList.add('active');
        pageTitle.textContent = 'Portal de Produtividade';
    } else if (page === 'calendar') {
        calendarArea.classList.add('active');
        pageTitle.textContent = 'Calendário – Pessoal';
        buildCalendar(currentDate);
    } else if (page === 'weekly') {
        weeklyArea.classList.add('active');
        pageTitle.textContent = 'Rotinas Semanais';
        renderRotinas();
    } else if (page === 'notes') {
        notesArea.classList.add('active');
        pageTitle.textContent = 'Notas Rápidas';
        renderNotes();
    } else if (page === 'advanced') {
        advancedArea.classList.add('active');
        pageTitle.textContent = 'Organização Avançada';
        renderAdvancedTasks();
    }
}
menuItems.forEach(li => li.addEventListener('click', () => switchPage(li.dataset.page)));

/* =========================================================
   CALENDÁRIO PESSOAL
   ========================================================= */
const calendarGrid = qs('#calendarGrid');
const monthYearEl = qs('#monthYear');
const prevBtn = qs('#prevMonth');
const nextBtn = qs('#nextMonth');
const modal = qs('#taskModal');
const taskFormCal = qs('#taskFormCal');
const taskTitleCal = qs('#taskTitleCal');
const taskDescCal = qs('#taskDescCal');
const cancelModal = qs('#cancelModal');
const dayTaskList = qs('#dayTaskList');

let currentDate = new Date();
let activeDay = null;
const CAL_STORAGE_KEY = 'calTasks';

function buildCalendar(date) {
    const y = date.getFullYear();
    const m = date.getMonth();
    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const monthName = date.toLocaleString('pt-BR', { month: 'long' });
    monthYearEl.textContent = `${monthName} / ${y}`;

    let html = '';
    const headers = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
    headers.forEach(h => html += `<div class="d header">${h}</div>`);
    for (let i = 0; i < firstDay; i++) html += '<div class="d"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
        const hasTask = hasTasks(y, m, d);
        html += `<div class="d ${hasTask ? 'has-task' : ''}" data-day="${d}">${d}</div>`;
    }
    calendarGrid.innerHTML = html;
}
function hasTasks(y, m, d) {
    const data = storage(CAL_STORAGE_KEY);
    return data[y] && data[y][m] && data[y][m][d] && data[y][m][d].length;
}
function loadDayTasks(y, m, d) {
    const data = storage(CAL_STORAGE_KEY);
    const tasks = (data[y] && data[y][m] && data[y][m][d]) ? data[y][m][d] : [];
    dayTaskList.innerHTML = tasks.map((t, i) => `
        <li class="day-task-item" data-index="${i}">
            <div>
                <h5>${t.title}</h5>
                ${t.desc ? `<p>${t.desc}</p>` : ''}
            </div>
            <div class="day-task-actions">
                <button class="btn-edit-cal">Editar</button>
                <button class="btn-delete-cal">Excluir</button>
            </div>
        </li>`).join('');
}
function saveDayTask(y, m, d, title, desc) {
    const data = storage(CAL_STORAGE_KEY);
    if (!data[y]) data[y] = {};
    if (!data[y][m]) data[y][m] = {};
    if (!data[y][m][d]) data[y][m][d] = [];
    data[y][m][d].push({ title, desc });
    storage(CAL_STORAGE_KEY, data);
}
function updateDayTask(y, m, d, index, title, desc) {
    const data = storage(CAL_STORAGE_KEY);
    data[y][m][d][index] = { title, desc };
    storage(CAL_STORAGE_KEY, data);
}
function deleteDayTask(y, m, d, index) {
    const data = storage(CAL_STORAGE_KEY);
    data[y][m][d].splice(index, 1);
    if (data[y][m][d].length === 0) delete data[y][m][d];
    storage(CAL_STORAGE_KEY, data);
}

calendarGrid.addEventListener('click', e => {
    const dayEl = e.target.closest('.d:not(.header)');
    if (!dayEl) return;
    const y = currentDate.getFullYear();
    const m = currentDate.getMonth();
    const d = +dayEl.dataset.day;
    openModal(y, m, d);
});
prevBtn.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    buildCalendar(currentDate);
});
nextBtn.addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    buildCalendar(currentDate);
});
cancelModal.addEventListener('click', closeModal);
window.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
});

function openModal(y, m, d) {
    activeDay = { y, m, d };
    qs('#modalTitle').textContent = `Tarefas de ${d}/${m + 1}/${y}`;
    loadDayTasks(y, m, d);
    modal.classList.remove('hidden');
}
function closeModal() {
    modal.classList.add('hidden');
    taskFormCal.reset();
}

taskFormCal.addEventListener('submit', e => {
    e.preventDefault();
    const { y, m, d } = activeDay;
    const title = taskTitleCal.value.trim();
    const desc = taskDescCal.value.trim();
    if (!title) return;
    saveDayTask(y, m, d, title, desc);
    loadDayTasks(y, m, d);
    buildCalendar(currentDate);
    taskFormCal.reset();
});

dayTaskList.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const card = btn.closest('.day-task-item');
    const index = +card.dataset.index;
    const { y, m, d } = activeDay;
    if (btn.classList.contains('btn-delete-cal')) {
        deleteDayTask(y, m, d, index);
        loadDayTasks(y, m, d);
        buildCalendar(currentDate);
    }
    if (btn.classList.contains('btn-edit-cal')) {
        const t = storage(CAL_STORAGE_KEY)[y][m][d][index];
        const newTitle = prompt('Novo título:', t.title);
        const newDesc = prompt('Nova descrição:', t.desc);
        if (newTitle !== null) {
            updateDayTask(y, m, d, index, newTitle.trim(), newDesc?.trim() || '');
            loadDayTasks(y, m, d);
        }
    }
});

/* =========================================================
   ROTINAS SEMANAIS
   ========================================================= */
const WEEK_STORAGE_KEY = 'weeklyRoutines';
const weekDays = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const weekLabels = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function renderRotinas() {
    const data = storage(WEEK_STORAGE_KEY);
    document.querySelectorAll('.day-column').forEach(col => {
        const day = col.dataset.day;
        const routines = data[day] || [];
        const list = col.querySelector('.routine-list');
        list.innerHTML = routines.map((r, i) => `
            <li class="routine-item" data-index="${i}">
                <span>${r}</span>
                <div class="routine-actions">
                    <button class="btn-edit-routine">✏️</button>
                    <button class="btn-delete-routine">🗑️</button>
                </div>
            </li>`).join('');
        attachRoutineEvents(col);
    });
}
function attachRoutineEvents(col) {
    const day = col.dataset.day;
    const input = qs('input', col);
    const btn = qs('button', col);

    btn.addEventListener('click', () => {
        const text = input.value.trim();
        if (!text) return;
        const data = storage(WEEK_STORAGE_KEY);
        if (!data[day]) data[day] = [];
        data[day].push(text);
        storage(WEEK_STORAGE_KEY, data);
        input.value = '';
        renderRotinas();
    });

    qsa('.btn-edit-routine', col).forEach((btn, i) => {
        btn.addEventListener('click', () => {
            const data = storage(WEEK_STORAGE_KEY);
            const novo = prompt('Editar rotina:', data[day][i]);
            if (novo !== null) {
                data[day][i] = novo.trim();
                storage(WEEK_STORAGE_KEY, data);
                renderRotinas();
            }
        });
    });
    qsa('.btn-delete-routine', col).forEach((btn, i) => {
        btn.addEventListener('click', () => {
            if (confirm('Excluir esta rotina?')) {
                const data = storage(WEEK_STORAGE_KEY);
                data[day].splice(i, 1);
                storage(WEEK_STORAGE_KEY, data);
                renderRotinas();
            }
        });
    });
}

/* =========================================================
   NOTAS RÁPIDAS
   ========================================================= */
const NOTE_KEY = 'notes';
const noteForm = qs('#noteForm');
const noteTitle = qs('#noteTitle');
const noteContent = qs('#noteContent');
const notesList = qs('#notesList');

function renderNotes() {
    const notes = storage(NOTE_KEY);
    notesList.innerHTML = notes.map((note, i) => `
        <li class="note-item" data-index="${i}">
            <div class="note-header">
                <span class="note-title">${note.title}</span>
                <div class="note-actions">
                    <button class="btn-edit-note">Editar</button>
                    <button class="btn-delete-note">Excluir</button>
                </div>
            </div>
            <div class="note-content">${note.content}</div>
        </li>`).join('');
}
function saveNote(title, content) {
    const notes = storage(NOTE_KEY);
    notes.push({ title, content });
    storage(NOTE_KEY, notes);
    renderNotes();
}
function updateNote(index, title, content) {
    const notes = storage(NOTE_KEY);
    notes[index] = { title, content };
    storage(NOTE_KEY, notes);
    renderNotes();
}
function deleteNote(index) {
    const notes = storage(NOTE_KEY);
    notes.splice(index, 1);
    storage(NOTE_KEY, notes);
    renderNotes();
}

noteForm.addEventListener('submit', e => {
    e.preventDefault();
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    if (!title || !content) return;
    saveNote(title, content);
    noteForm.reset();
});
notesList.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const card = btn.closest('.note-item');
    const index = +card.dataset.index;
    if (btn.classList.contains('btn-delete-note')) {
        if (confirm('Excluir esta nota?')) deleteNote(index);
    }
    if (btn.classList.contains('btn-edit-note')) {
        const notes = storage(NOTE_KEY);
        const note = notes[index];
        const newTitle = prompt('Novo título:', note.title);
        const newContent = prompt('Novo conteúdo:', note.content);
        if (newTitle !== null && newContent !== null) {
            updateNote(index, newTitle.trim(), newContent.trim());
        }
    }
});

/* =========================================================
   ORGANIZAÇÃO AVANÇADA
   ========================================================= */
const ADV_KEY = 'tcc_advanced_tasks';
const advancedForm = qs('#advancedTaskForm');
const advancedList = qs('#advancedTaskList');
const filterToday = qs('#filterToday');
const filterPriority = qs('#filterPriority');
const filterDone = qs('#filterDone');

function renderAdvancedTasks() {
    let tasks = storage(ADV_KEY);
    if (filterToday.checked) {
        const today = new Date().toISOString().split('T')[0];
        tasks = tasks.filter(t => t.date === today);
    }
    if (filterPriority.checked) {
        tasks = tasks.filter(t => t.priority === 'alta');
    }
    if (!filterDone.checked) {
        tasks = tasks.filter(t => !t.done);
    }

    advancedList.innerHTML = tasks.map((t, i) => {
        const subtasks = t.subtasks ? t.subtasks.split('\n').filter(s => s.trim()) : [];
        return `
            <li class="advanced-task-item" data-index="${i}">
                <div class="task-header">
                    <div>
                        <h4>${t.title}</h4>
                        <div class="task-meta">
                            ${t.category} • ${t.tags} • ${
                                t.priority === 'alta' ? '🔴' :
                                t.priority === 'media' ? '🟡' : '🟢'
                            } ${t.priority} • ${t.date}
                        </div>
                    </div>
                    <div>
                        <button class="btn-toggle-done">${t.done ? '✅' : '⬜'}</button>
                        <button class="btn-delete-adv">🗑️</button>
                    </div>
                </div>
                ${
                    subtasks.length
                        ? `<ul class="subtasks">${subtasks.map(s => `<li>${s}</li>`).join('')}</ul>`
                        : ''
                }
            </li>`;
    }).join('');
}

advancedForm.addEventListener('submit', e => {
    e.preventDefault();
    const tasks = storage(ADV_KEY);
    tasks.push({
        title: qs('#advTitle').value.trim(),
        category: qs('#advCategory').value.trim(),
        tags: qs('#advTags').value.trim(),
        priority: qs('#advPriority').value,
        date: qs('#advDate').value,
        subtasks: qs('#advSubtasks').value.trim(),
        done: false
    });
    storage(ADV_KEY, tasks);
    advancedForm.reset();
    renderAdvancedTasks();
});

advancedList.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const index = +btn.closest('.advanced-task-item').dataset.index;
    const tasks = storage(ADV_KEY);
    if (btn.classList.contains('btn-delete-adv')) {
        tasks.splice(index, 1);
        storage(ADV_KEY, tasks);
        renderAdvancedTasks();
    }
    if (btn.classList.contains('btn-toggle-done')) {
        tasks[index].done = !tasks[index].done;
        storage(ADV_KEY, tasks);
        renderAdvancedTasks();
    }
});

[filterToday, filterPriority, filterDone].forEach(el =>
    el.addEventListener('change', renderAdvancedTasks)
);

/* ---------- INIT ---------- */
renderTasks();
renderGoals();
buildCalendar(currentDate);
switchPage('dashboard');