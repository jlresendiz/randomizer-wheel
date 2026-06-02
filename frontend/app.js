// ========================================
// Randomizer Wheel — Frontend Application
// ========================================

// ========================================
// State
// ========================================
var state = {
    participants: [],
    winner: null,
    isSpinning: false,
    isApiCalling: false,
    error: null,
    wheelRotation: 0,
};

// ========================================
// Constants
// ========================================
var API_BASE = 'http://localhost:8000';
var MAX_PARTICIPANTS = 50;
var MAX_NAME_LENGTH = 30;
var SPIN_DURATION = 4000;
var MIN_FULL_SPINS = 5;

var SEGMENT_COLORS = [
    '#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF',
    '#FF8B94', '#C39BD3', '#85C1E9', '#F8C471',
    '#82E0AA', '#F1948A', '#85929E', '#D7BDE2',
];

// ========================================
// DOM References
// ========================================
var dom = {};

function cacheDom() {
    dom.input = document.getElementById('participant-input');
    dom.addBtn = document.getElementById('add-btn');
    dom.list = document.getElementById('participant-list');
    dom.count = document.getElementById('participant-count');
    dom.clearBtn = document.getElementById('clear-btn');
    dom.spinBtn = document.getElementById('spin-btn');
    dom.canvas = document.getElementById('wheel-canvas');
    dom.errorMsg = document.getElementById('error-message');
    dom.loadingOverlay = document.getElementById('loading-overlay');
    dom.winnerDisplay = document.getElementById('winner-display');
    dom.winnerCelebration = document.getElementById('winner-celebration');
    dom.ctx = dom.canvas.getContext('2d');
}

// Canvas geometry (recomputed on resize)
var canvasSize = 0;
var centerX = 0;
var centerY = 0;
var radius = 0;

// ========================================
// Canvas Setup
// ========================================
function setupCanvas() {
    var container = dom.canvas.parentElement;
    var size = Math.min(container.clientWidth, 420);
    if (size < 200) size = 200;

    var dpr = window.devicePixelRatio || 1;
    dom.canvas.width = size * dpr;
    dom.canvas.height = size * dpr;
    dom.canvas.style.width = size + 'px';
    dom.canvas.style.height = size + 'px';

    dom.ctx.setTransform(1, 0, 0, 1, 0, 0);
    dom.ctx.scale(dpr, dpr);

    canvasSize = size;
    centerX = size / 2;
    centerY = size / 2;
    radius = size / 2 - 10;
}

// ========================================
// Canvas Drawing
// ========================================
function drawWheel() {
    var ctx = dom.ctx;
    var count = state.participants.length;

    ctx.clearRect(0, 0, canvasSize, canvasSize);

    if (count === 0) {
        drawEmptyWheel(ctx);
        return;
    }

    var arcSize = (2 * Math.PI) / count;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(state.wheelRotation);

    for (var i = 0; i < count; i++) {
        var startAngle = i * arcSize;
        var endAngle = startAngle + arcSize;

        // Segment fill
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = SEGMENT_COLORS[i % SEGMENT_COLORS.length];
        ctx.fill();

        // Segment border
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Text label
        ctx.save();
        ctx.rotate(startAngle + arcSize / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        var fontSize = Math.max(11, Math.min(16, radius * 0.11));
        ctx.font = 'bold ' + fontSize + 'px "Segoe UI", system-ui, sans-serif';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 3;

        var name = state.participants[i];
        if (count > 20 && name.length > 8) {
            name = name.substring(0, 7) + '…';
        }
        ctx.fillText(name, radius - 14, fontSize * 0.35);
        ctx.restore();
    }

    // Center hub
    var hubRadius = radius * 0.12;
    ctx.beginPath();
    ctx.arc(0, 0, hubRadius, 0, 2 * Math.PI);
    ctx.fillStyle = '#1a1a3e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Hub inner dot
    ctx.beginPath();
    ctx.arc(0, 0, hubRadius * 0.35, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fill();

    ctx.restore();
}

function drawEmptyWheel(ctx) {
    ctx.save();
    ctx.translate(centerX, centerY);

    // Outer ring
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.fillStyle = '#2a2a4e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Dashed inner ring
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.75, 0, 2 * Math.PI);
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    // Text
    ctx.fillStyle = '#8888a0';
    var fontSize = Math.max(12, radius * 0.08);
    ctx.font = fontSize + 'px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Add participants', 0, -fontSize * 0.5);
    ctx.fillText('to begin', 0, fontSize * 0.8);

    ctx.restore();
}

// ========================================
// API Client
// ========================================
function callPickWinner(participants) {
    var controller = new AbortController();
    var timeoutId = setTimeout(function () {
        controller.abort();
    }, 10000);

    return fetch(API_BASE + '/api/pick-winner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participants: participants }),
        signal: controller.signal,
    })
        .then(function (response) {
            clearTimeout(timeoutId);
            if (!response.ok) {
                return response.json().then(function (err) {
                    var msg = 'Failed to pick a winner.';
                    if (err.detail) {
                        if (Array.isArray(err.detail)) {
                            msg = err.detail.map(function (d) { return d.msg; }).join('; ');
                        } else if (typeof err.detail === 'string') {
                            msg = err.detail;
                        }
                    }
                    throw new Error(msg);
                }).catch(function (parseErr) {
                    if (parseErr instanceof Error && parseErr.message !== 'Failed to pick a winner.') {
                        throw parseErr;
                    }
                    throw new Error('Server error (HTTP ' + response.status + '). Please try again.');
                });
            }
            return response.json();
        })
        .catch(function (err) {
            clearTimeout(timeoutId);
            if (err.name === 'AbortError') {
                throw new Error('Request timed out. Please try again.');
            }
            throw err;
        });
}

// ========================================
// Spin Animation Engine
// ========================================
function startSpin() {
    if (state.isSpinning || state.isApiCalling) return;
    if (state.participants.length === 0) {
        showError('Add at least one participant before spinning.');
        return;
    }

    state.isSpinning = true;
    state.isApiCalling = true;
    clearWinner();
    hideError();
    updateSpinButton();
    showLoading();

    callPickWinner(state.participants)
        .then(function (data) {
            state.winner = { name: data.winner, index: data.winner_index };
            state.isApiCalling = false;
            hideLoading();

            var segmentAngle = (2 * Math.PI) / state.participants.length;
            var segmentCenter = data.winner_index * segmentAngle + segmentAngle / 2;
            var fullSpins = MIN_FULL_SPINS * 2 * Math.PI;

            // Compute delta in [0, 2PI) so the segment center lands at the pointer (-PI/2)
            var raw = (-Math.PI / 2 - segmentCenter - state.wheelRotation) % (2 * Math.PI);
            var deltaInCycle = raw < 0 ? raw + 2 * Math.PI : raw;
            var targetAngle = state.wheelRotation + fullSpins + deltaInCycle;

            animateSpin(targetAngle);
        })
        .catch(function (err) {
            state.isSpinning = false;
            state.isApiCalling = false;
            hideLoading();
            updateSpinButton();
            var message = err.message || 'Cannot connect to the server. Is the backend running?';
            showError(message);
        });
}

function animateSpin(targetAngle) {
    var startAngle = state.wheelRotation;
    var totalDelta = targetAngle - startAngle;
    var startTime = performance.now();
    dom.canvas.classList.add('spinning');

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    function frame(currentTime) {
        var elapsed = currentTime - startTime;
        var progress = Math.min(elapsed / SPIN_DURATION, 1);
        var easedProgress = easeOutCubic(progress);

        state.wheelRotation = startAngle + totalDelta * easedProgress;
        drawWheel();

        if (progress < 1) {
            requestAnimationFrame(frame);
        } else {
            state.wheelRotation = targetAngle;
            state.isSpinning = false;
            dom.canvas.classList.remove('spinning');
            updateSpinButton();
            showWinner(state.winner);
        }
    }

    requestAnimationFrame(frame);
}

// ========================================
// Participant Management
// ========================================
function validateParticipant(name) {
    var trimmed = name.trim();
    if (!trimmed) {
        return { valid: false, error: 'Name cannot be empty.' };
    }
    if (trimmed.length > MAX_NAME_LENGTH) {
        return { valid: false, error: 'Name too long (max ' + MAX_NAME_LENGTH + ' characters).' };
    }
    var exists = state.participants.some(function (p) {
        return p.toLowerCase() === trimmed.toLowerCase();
    });
    if (exists) {
        return { valid: false, error: 'Duplicate name.' };
    }
    if (state.participants.length >= MAX_PARTICIPANTS) {
        return { valid: false, error: 'Maximum ' + MAX_PARTICIPANTS + ' participants reached.' };
    }
    return { valid: true, name: trimmed };
}

function addParticipant(name) {
    if (state.isSpinning) return false;

    var result = validateParticipant(name);
    if (!result.valid) {
        showError(result.error);
        return false;
    }

    state.participants.push(result.name);
    clearWinner();
    renderParticipantList();
    drawWheel();
    return true;
}

function removeParticipant(index) {
    if (state.isSpinning) return;

    // Animate removal
    var items = dom.list.children;
    if (items[index]) {
        items[index].classList.add('removing');
    }

    setTimeout(function () {
        state.participants.splice(index, 1);
        clearWinner();
        renderParticipantList();
        drawWheel();
    }, 200);
}

function clearAll() {
    if (state.isSpinning) return;
    state.participants = [];
    clearWinner();
    renderParticipantList();
    drawWheel();
}

function renderParticipantList() {
    dom.list.innerHTML = '';

    state.participants.forEach(function (name, i) {
        var li = document.createElement('li');
        li.className = 'participant-item';

        var badge = document.createElement('span');
        badge.className = 'index-badge';
        badge.textContent = i + 1;

        var nameSpan = document.createElement('span');
        nameSpan.className = 'name';
        nameSpan.textContent = name;

        var removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.innerHTML = '&#10005;';
        removeBtn.setAttribute('aria-label', 'Remove ' + name);
        removeBtn.addEventListener('click', (function (idx) {
            return function () { removeParticipant(idx); };
        })(i));

        li.appendChild(badge);
        li.appendChild(nameSpan);
        li.appendChild(removeBtn);
        dom.list.appendChild(li);
    });

    dom.count.textContent = state.participants.length + ' participant' + (state.participants.length !== 1 ? 's' : '');
    updateSpinButton();
}

// ========================================
// Winner Display
// ========================================
function showWinner(winner) {
    dom.winnerDisplay.textContent = winner.name;
    dom.winnerDisplay.className = 'winner-display winner-revealed';
    spawnConfetti();
}

function clearWinner() {
    dom.winnerDisplay.innerHTML = '<span class="winner-placeholder">Spin to pick a winner</span>';
    dom.winnerDisplay.className = 'winner-display';
    dom.winnerCelebration.innerHTML = '';
    dom.winnerCelebration.classList.add('hidden');
}

function spawnConfetti() {
    var container = dom.winnerCelebration;
    container.classList.remove('hidden');
    var colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF', '#FF8B94', '#C39BD3'];

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < 30; i++) {
        var particle = document.createElement('div');
        particle.className = 'confetti-particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.backgroundColor = colors[i % colors.length];
        particle.style.animationDelay = Math.random() * 0.5 + 's';
        particle.style.animationDuration = (1.5 + Math.random() * 1) + 's';
        particle.style.width = (6 + Math.random() * 10) + 'px';
        particle.style.height = (6 + Math.random() * 10) + 'px';
        fragment.appendChild(particle);
    }
    container.appendChild(fragment);

    setTimeout(function () {
        container.innerHTML = '';
        container.classList.add('hidden');
    }, 3000);
}

// ========================================
// Error Handling
// ========================================
var errorTimeout = null;

function showError(message) {
    if (errorTimeout) clearTimeout(errorTimeout);

    state.error = message;
    dom.errorMsg.textContent = message;
    dom.errorMsg.classList.remove('hidden');

    errorTimeout = setTimeout(function () {
        if (state.error === message) hideError();
    }, 5000);
}

function hideError() {
    state.error = null;
    dom.errorMsg.classList.add('hidden');
    if (errorTimeout) {
        clearTimeout(errorTimeout);
        errorTimeout = null;
    }
}

// ========================================
// Loading State
// ========================================
function showLoading() {
    dom.loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
    dom.loadingOverlay.classList.add('hidden');
}

// ========================================
// UI Updates
// ========================================
function updateSpinButton() {
    var disabled = state.isSpinning || state.isApiCalling || state.participants.length === 0;
    dom.spinBtn.disabled = disabled;
    if (state.isSpinning) {
        dom.spinBtn.classList.add('spinning');
    } else {
        dom.spinBtn.classList.remove('spinning');
    }
}

// ========================================
// Event Handlers
// ========================================
function onAddClick() {
    hideError();
    var value = dom.input.value;
    if (addParticipant(value)) {
        dom.input.value = '';
        dom.input.focus();
    }
}

function onInputKeydown(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        onAddClick();
    }
}

function onClearClick() {
    hideError();
    clearAll();
}

function onSpinClick() {
    hideError();
    startSpin();
}

function onResize() {
    setupCanvas();
    drawWheel();
}

// ========================================
// Initialization
// ========================================
function init() {
    cacheDom();
    setupCanvas();

    dom.addBtn.addEventListener('click', onAddClick);
    dom.input.addEventListener('keydown', onInputKeydown);
    dom.clearBtn.addEventListener('click', onClearClick);
    dom.spinBtn.addEventListener('click', onSpinClick);

    window.addEventListener('resize', debounce(onResize, 150));

    updateSpinButton();
    drawWheel();
    dom.input.focus();
}

function debounce(fn, delay) {
    var timer = null;
    return function () {
        if (timer) clearTimeout(timer);
        timer = setTimeout(fn, delay);
    };
}

// Boot
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ========================================
// Public API (exposed for tests)
// ========================================
var App = {
    getState: function () { return state; },
    validateParticipant: validateParticipant,
    addParticipant: addParticipant,
    removeParticipant: removeParticipant,
    clearAll: clearAll,
    computeTargetAngle: function (winnerIndex, participantCount) {
        var segmentAngle = (2 * Math.PI) / participantCount;
        var segmentCenter = winnerIndex * segmentAngle + segmentAngle / 2;
        var fullSpins = MIN_FULL_SPINS * 2 * Math.PI;
        var raw = (-Math.PI / 2 - segmentCenter - state.wheelRotation) % (2 * Math.PI);
        var deltaInCycle = raw < 0 ? raw + 2 * Math.PI : raw;
        return state.wheelRotation + fullSpins + deltaInCycle;
    },
};
