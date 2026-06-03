/**
 * Seminar-Steuerungs-Script
 * Funktionalitäten: Timer, Fortschrittsanzeige, Aktive Phase, localStorage-Speicherung
 */

// Globaler Status für die Timer
const activeTimers = {};

document.addEventListener('DOMContentLoaded', () => {
    loadState();
    updateProgress();
});

/**
 * 1. Fortschrittsanzeige & Phasen-Checkboxes
 */
function updateProgress() {
    const checkboxes = document.querySelectorAll('.phase-check');
    const total = checkboxes.length;
    let checkedCount = 0;

    const checkedStates = [];

    checkboxes.forEach((cb, index) => {
        if (cb.checked) {
            checkedCount++;
        }
        checkedStates.push(cb.checked);
    });

    const percent = total > 0 ? (checkedCount / total) * 100 : 0;
    document.getElementById('progress-bar').style.width = percent + '%';

    // Speichern der Checkbox-Zustände
    localStorage.setItem('seminar-checked-phases', JSON.stringify(checkedStates));
}

/**
 * 2. Timer-Funktionalität
 */
function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

function startTimer(id, initialSeconds) {
    if (activeTimers[id]) return; // Timer läuft bereits

    const display = document.getElementById(`timer-${id}`);
    let timeLeft = parseCurrentTime(display.textContent);

    activeTimers[id] = setInterval(() => {
        if (timeLeft <= 0) {
            clearInterval(activeTimers[id]);
            delete activeTimers[id];
            return;
        }
        timeLeft--;
        display.textContent = formatTime(timeLeft);
    }, 1000);
}

function pauseTimer(id) {
    if (activeTimers[id]) {
        clearInterval(activeTimers[id]);
        delete activeTimers[id];
    }
}

function resetTimer(id, initialSeconds) {
    pauseTimer(id);
    const display = document.getElementById(`timer-${id}`);
    display.textContent = formatTime(initialSeconds);
}

function parseCurrentTime(timeString) {
    const parts = timeString.split(':');
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
}

/**
 * 3. Aktuelle Phase markieren
 */
function setActivePhase(phaseId, phaseTitle) {
    // Alle Markierungen entfernen
    document.querySelectorAll('.phase-row').forEach(row => {
        row.classList.remove('active-phase');
    });

    // Neue Markierung setzen
    const activeRow = document.getElementById(`phase-${phaseId}`);
    if (activeRow) {
        activeRow.classList.add('active-phase');
    }

    // Kopfzeile aktualisieren
    document.getElementById('current-phase-display').textContent = phaseTitle;

    // Speichern
    localStorage.setItem('seminar-active-phase-id', phaseId);
    localStorage.setItem('seminar-active-phase-title', phaseTitle);
}

/**
 * 4. LocalStorage Laden & Zurücksetzen
 */
function loadState() {
    // Checkboxen laden
    const savedChecked = JSON.parse(localStorage.getItem('seminar-checked-phases'));
    if (savedChecked) {
        const checkboxes = document.querySelectorAll('.phase-check');
        checkboxes.forEach((cb, index) => {
            if (savedChecked[index] !== undefined) {
                cb.checked = savedChecked[index];
            }
        });
    }

    // Aktive Phase laden
    const savedPhaseId = localStorage.getItem('seminar-active-phase-id');
    const savedPhaseTitle = localStorage.getItem('seminar-active-phase-title');
    if (savedPhaseId && savedPhaseTitle) {
        setActivePhase(savedPhaseId, savedPhaseTitle);
    }
}

function resetAllProgress() {
    if (confirm('Möchten Sie den gesamten Seminarfortschritt wirklich zurücksetzen?')) {
        localStorage.removeItem('seminar-checked-phases');
        localStorage.removeItem('seminar-active-phase-id');
        localStorage.removeItem('seminar-active-phase-title');

        // UI zurücksetzen
        document.querySelectorAll('.phase-check').forEach(cb => cb.checked = false);
        document.querySelectorAll('.phase-row').forEach(row => row.classList.remove('active-phase'));
        document.getElementById('current-phase-display').textContent = 'Keine';
        updateProgress();

        // Timer stoppen wir hier nicht zwingend, aber wir könnten
        Object.keys(activeTimers).forEach(id => pauseTimer(id));

        // Timer Anzeigen zurücksetzen (Standardwerte)
        resetTimer('ue1', 2700);
        resetTimer('p1', 600);
        resetTimer('ue2', 2700);
        resetTimer('p2', 600);
        resetTimer('ue3', 2700);
        resetTimer('p3', 600);
        resetTimer('ue4', 2700);
    }
}
