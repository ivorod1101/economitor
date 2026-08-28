const state = {
  rooms: {
    1: { occupied: false, timer: null, timeLeft: 10 },
    2: { occupied: false, timer: null, timeLeft: 10 },
    3: { occupied: false, timer: null, timeLeft: 10 }
  },
  kwhSavedTotal: 0.0,
  costPerKwh: 0.92,
  toleranceSeconds: 10
};

function updateTolerances() {
  const select = document.getElementById('demo-speed');
  state.toleranceSeconds = parseInt(select.value);
  addLog(`Configuração atualizada: Tolerância alterada para ${state.toleranceSeconds} segundos.`);
}

function togglePresence(roomId) {
  const room = state.rooms[roomId];
  room.occupied = !room.occupied;

  const card = document.getElementById(`room-${roomId}`);
  const badge = document.getElementById(`badge-${roomId}`);
  const lightState = document.getElementById(`light-${roomId}`);
  const acState = document.getElementById(`ac-${roomId}`);
  const btn = document.getElementById(`btn-${roomId}`);
  const timerDisplay = document.getElementById(`timer-${roomId}`);

  if (room.occupied) {
    if (room.timer) {
      clearInterval(room.timer);
      room.timer = null;
    }

    card.classList.add('occupied');
    badge.className = 'status-badge occupied';
    badge.textContent = 'Ocupada';

    lightState.className = 'equip-state on';
    lightState.textContent = 'LIGADO';

    acState.className = 'equip-state on';
    acState.textContent = 'LIGADO';

    btn.className = 'action-btn btn-exit';
    btn.textContent = 'Simular Saída de Pessoa';

    timerDisplay.classList.remove('active');

    addLog(`ENTRADA DETECTADA: Sala ${roomId} ocupada. Lâmpadas e Ar acionados.`);
  } else {
    btn.className = 'action-btn btn-enter';
    btn.textContent = 'Simular Entrada de Pessoa';
    
    badge.className = 'status-badge empty';
    badge.textContent = 'Ausência Detectada';

    room.timeLeft = state.toleranceSeconds;
    document.getElementById(`time-val-${roomId}`).textContent = room.timeLeft;
    timerDisplay.classList.add('active');

    addLog(`AUSÊNCIA DETECTADA: Sala ${roomId} desocupada. Cronômetro iniciado (${state.toleranceSeconds}s).`);

    room.timer = setInterval(() => {
      room.timeLeft--;
      document.getElementById(`time-val-${roomId}`).textContent = room.timeLeft;

      if (room.timeLeft <= 0) {
        clearInterval(room.timer);
        room.timer = null;
        
        card.classList.remove('occupied');
        badge.textContent = 'Desocupada';

        lightState.className = 'equip-state off';
        lightState.textContent = 'DESLIGADO';

        acState.className = 'equip-state off';
        acState.textContent = 'DESLIGADO';

        timerDisplay.classList.remove('active');

        calculateSavings();
        addLog(`⚡ DESLIGAMENTO AUTOMÁTICO: Cargas da Sala ${roomId} cortadas por inatividade.`);
      }
    }, 1000);
  }
  updateGlobalStatus();
}

function calculateSavings() {
  state.kwhSavedTotal += 0.15;
  const moneySaved = state.kwhSavedTotal * state.costPerKwh;

  document.getElementById('kwh-saved').textContent = `${state.kwhSavedTotal.toFixed(2)} kWh`;
  document.getElementById('money-saved').textContent = `R$ ${moneySaved.toFixed(2).replace('.', ',')}`;
}

function updateGlobalStatus() {
  const anyOccupied = Object.values(state.rooms).some(r => r.occupied);
  const totalStatusEl = document.getElementById('total-status');

  if (anyOccupied) {
    totalStatusEl.textContent = 'Consumo Ativo';
    totalStatusEl.style.color = 'var(--accent-amber)';
  } else {
    totalStatusEl.textContent = 'Otimizado';
    totalStatusEl.style.color = 'var(--accent-green)';
  }
}

function addLog(message) {
  const logList = document.getElementById('log-list');
  const now = new Date();
  const timeStr = now.toLocaleTimeString('pt-BR');

  const li = document.createElement('li');
  li.className = 'log-item';
  li.innerHTML = `<span>${message}</span><span class="log-time">${timeStr}</span>`;

  logList.insertBefore(li, logList.firstChild);
}
