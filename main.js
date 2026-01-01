// NEON RIFT: ASCENDANCE - Main JavaScript File
// Converted from React/TypeScript to Vanilla JavaScript

// Import with error handling - will be loaded asynchronously
let getTacticalAdvice = async () => "COMM LINK ERROR. RELY ON INSTINCT.";

// Load Gemini service
import('./services/geminiService.js')
  .then(module => {
    getTacticalAdvice = module.getTacticalAdvice;
  })
  .catch(error => {
    console.warn('Could not load Gemini service:', error);
  });

// ============================================
// TYPES & CONSTANTS
// ============================================

const INITIAL_USER = {
  username: "CYBER_PILOT_01",
  avatar: "https://picsum.photos/seed/cyber1/200",
  stats: {
    gamesPlayed: 142,
    totalWins: 89,
    highScore: 12500,
    memoryBestMoves: 16,
    memoryBestTime: 45
  }
};

const SYMBOLS = ['⚡', '🔋', '📡', '💾', '🛰️', '🤖', '🕹️', '🧬'];

// ============================================
// UTILITY FUNCTIONS
// ============================================

function createElement(tag, className = '', textContent = '', attributes = {}) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (textContent) el.textContent = textContent;
  Object.keys(attributes).forEach(key => {
    if (key === 'style' && typeof attributes[key] === 'object') {
      Object.assign(el.style, attributes[key]);
    } else {
      el.setAttribute(key, attributes[key]);
    }
  });
  return el;
}

function formatTime(s) {
  if (s === null || s === undefined) return 'N/A';
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function shuffle(array) {
  let m = array.length, t, i;
  while (m) {
    i = Math.floor(Math.random() * m--);
    t = array[m];
    array[m] = array[i];
    array[i] = t;
  }
  return array;
}

// ============================================
// STATE MANAGEMENT
// ============================================

let appState = {
  currentView: 'HUB',
  user: { ...INITIAL_USER }
};

function setState(updates) {
  appState = { ...appState, ...updates };
  render();
}

function updateGlobalStats(won) {
  setState({
    user: {
      ...appState.user,
      stats: {
        ...appState.user.stats,
        gamesPlayed: appState.user.stats.gamesPlayed + 1,
        totalWins: won ? appState.user.stats.totalWins + 1 : appState.user.stats.totalWins
      }
    }
  });
}

function handleNeonRiftGameOver(score) {
  setState({
    user: {
      ...appState.user,
      stats: {
        ...appState.user.stats,
        gamesPlayed: appState.user.stats.gamesPlayed + 1,
        highScore: Math.max(appState.user.stats.highScore, score)
      }
    },
    currentView: 'HUB'
  });
}

function handleMemoryComplete(moves, time) {
  setState({
    user: {
      ...appState.user,
      stats: {
        ...appState.user.stats,
        gamesPlayed: appState.user.stats.gamesPlayed + 1,
        memoryBestMoves: appState.user.stats.memoryBestMoves ? Math.min(appState.user.stats.memoryBestMoves, moves) : moves,
        memoryBestTime: appState.user.stats.memoryBestTime ? Math.min(appState.user.stats.memoryBestTime, time) : time
      }
    },
    currentView: 'HUB'
  });
}

// ============================================
// ICON HELPERS (Simple SVG Icons)
// ============================================

function createIcon(name, size = 24, className = '') {
  const icons = {
    Play: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`,
    Grid3X3: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>`,
    Brain: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44L2 22v-4a2.5 2.5 0 0 1 2-2.45V4.5A2.5 2.5 0 0 1 6.5 2Z"></path><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44L22 22v-4a2.5 2.5 0 0 0-2-2.45V4.5A2.5 2.5 0 0 0 17.5 2Z"></path></svg>`,
    Rocket: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.5-1.5 4-1.5 4s2.5 0 4-1.5l2-2"></path><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path></svg>`,
    User: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
    Settings: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"></path></svg>`,
    BarChart: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>`,
    RefreshCw: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>`,
    ArrowLeft: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>`,
    Zap: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    Shield: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    Cpu: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>`,
    Pause: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`,
    ChevronDown: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>`,
    ChevronUp: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"></polyline></svg>`,
    Save: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>`,
    Volume2: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>`,
    Gamepad2: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="6" y1="12" x2="10" y2="12"></line><line x1="8" y1="10" x2="8" y2="14"></line><line x1="15" y1="13" x2="15.01" y2="13"></line><line x1="18" y1="11" x2="18.01" y2="11"></line><rect x="2" y="6" width="20" height="12" rx="2"></rect></svg>`,
    Database: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>`,
    Trash2: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`,
    Trophy: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2"></path><path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2"></path><path d="M6 5h12"></path><path d="M6 9v6a6 6 0 0 0 12 0V9"></path><line x1="6 15" y1="15" x2="18" y2="15"></line><line x1="6 19" y1="19" x2="12" y2="19"></line><line x1="12" y1="19" x2="18" y2="19"></line></svg>`,
    Terminal: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`,
    Timer: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="10" y1="2" x2="14" y2="2"></line><line x1="12" y1="14" x2="15" y2="11"></line><circle cx="12" cy="14" r="8"></circle></svg>`,
    MousePointer2: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z"></path></svg>`
  };
  
  const svg = icons[name] || '';
  if (!svg) {
    // Return empty div if icon not found
    const div = document.createElement('div');
    div.style.width = `${size}px`;
    div.style.height = `${size}px`;
    if (className) div.className = className;
    return div;
  }
  
  const div = document.createElement('div');
  div.innerHTML = svg;
  const svgEl = div.firstChild;
  
  // Use setAttribute for SVG elements instead of className
  if (className && svgEl) {
    if (svgEl.setAttribute) {
      svgEl.setAttribute('class', className);
    } else if (svgEl.className !== undefined) {
      try {
        svgEl.className = className;
      } catch (e) {
        // If className fails, try setAttribute
        if (svgEl.setAttribute) {
          svgEl.setAttribute('class', className);
        }
      }
    }
  }
  
  return svgEl || div;
}

// ============================================
// GAME CARD COMPONENT
// ============================================

function createGameCard(title, desc, iconName, color, onClick, preview) {
  const colorMap = {
    cyan: 'hover:border-cyan-400 group-hover:text-cyan-400 border-cyan-400/30',
    pink: 'hover:border-pink-500 group-hover:text-pink-500 border-pink-500/30',
    purple: 'hover:border-purple-500 group-hover:text-purple-500 border-purple-500/30'
  };

  const accentMap = {
    cyan: 'bg-cyan-400/10',
    pink: 'bg-pink-500/10',
    purple: 'bg-purple-500/10'
  };

  const card = createElement('div', `group relative overflow-hidden rounded-xl border-2 transition-all duration-300 cursor-pointer glass-panel h-80 flex flex-col ${colorMap[color]}`);
  card.onclick = onClick;

  const bgImg = createElement('div', `absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${accentMap[color]}`);
  const img = createElement('img', 'w-full h-full object-cover opacity-20');
  img.src = preview;
  img.alt = title;
  bgImg.appendChild(img);

  const content = createElement('div', 'relative z-10 p-6 flex flex-col h-full justify-between');
  
  const topRow = createElement('div', 'flex items-center justify-between');
  const iconContainer = createElement('div', 'p-3 rounded-lg bg-black/40 border border-white/10 group-hover:scale-110 transition-transform');
  iconContainer.appendChild(createIcon(iconName, 24, color === 'cyan' ? 'text-cyan-400' : color === 'pink' ? 'text-pink-500' : 'text-purple-500'));
  const status = createElement('div', 'text-xs font-orbitron opacity-50 uppercase tracking-widest', 'SYSTEM_LIVE');
  topRow.appendChild(iconContainer);
  topRow.appendChild(status);

  const middle = createElement('div');
  const titleEl = createElement('h3', 'text-2xl font-orbitron font-bold mb-2 group-hover:translate-x-2 transition-transform uppercase', title);
  const descEl = createElement('p', 'text-sm opacity-60 leading-relaxed font-light', desc);
  middle.appendChild(titleEl);
  middle.appendChild(descEl);

  const button = createElement('button', 'flex items-center gap-2 mt-4 text-sm font-orbitron tracking-tighter uppercase group-hover:neon-text-cyan transition-all');
  button.appendChild(createIcon('Play', 16));
  button.appendChild(document.createTextNode(' INITIATE_SESSION'));

  content.appendChild(topRow);
  content.appendChild(middle);
  content.appendChild(button);
  
  card.appendChild(bgImg);
  card.appendChild(content);

  return card;
}

// ============================================
// DASHBOARD COMPONENT
// ============================================

function renderDashboard(user, onNavigate) {
  const container = createElement('div', 'min-h-screen p-8 md:p-12 relative overflow-hidden');

  const orb1 = createElement('div', 'absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 rounded-full blur-[120px] floating-orb');
  const orb2 = createElement('div', 'absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-500/10 rounded-full blur-[120px] floating-orb');
  orb2.style.animationDelay = '2s';

  const header = createElement('header', 'flex flex-col md:flex-row justify-between items-start md:items-center mb-16 relative z-20');
  
  const titleSection = createElement('div');
  const title = createElement('h1', 'text-5xl md:text-7xl font-orbitron font-black tracking-tighter italic flex items-baseline gap-2');
  title.innerHTML = 'NEON RIFT <span class="text-xl md:text-2xl text-cyan-400 not-italic font-bold">ASCENDANCE</span>';
  const subtitle = createElement('p', 'text-pink-500/70 uppercase tracking-[0.3em] font-medium text-xs mt-2', 'VIRTUAL ARCADE PROTOCOL // v3.1.0');
  titleSection.appendChild(title);
  titleSection.appendChild(subtitle);

  const profileCard = createElement('div', 'mt-6 md:mt-0 flex items-center gap-4 p-4 glass-panel rounded-2xl border border-white/10 cursor-pointer hover:border-cyan-400/50 transition-all group');
  profileCard.onclick = () => onNavigate('PROFILE');
  
  const avatarContainer = createElement('div', 'relative');
  const avatar = createElement('img', 'w-12 h-12 rounded-full border-2 border-cyan-400');
  avatar.src = user.avatar;
  avatar.alt = 'Avatar';
  const statusDot = createElement('div', 'absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-900 animate-pulse');
  avatarContainer.appendChild(avatar);
  avatarContainer.appendChild(statusDot);

  const userInfo = createElement('div', 'text-left pr-4');
  const operatorLabel = createElement('p', 'text-xs opacity-50 uppercase font-bold tracking-widest', 'Operator');
  const username = createElement('p', 'font-orbitron font-bold group-hover:text-cyan-400', user.username);
  userInfo.appendChild(operatorLabel);
  userInfo.appendChild(username);

  const scoreSection = createElement('div', 'border-l border-white/10 pl-4 h-10 flex flex-col justify-center');
  const scoreLabel = createElement('span', 'text-xs opacity-50 uppercase', 'Score');
  const scoreValue = createElement('span', 'font-orbitron text-pink-500 leading-none', user.stats.highScore.toString());
  scoreSection.appendChild(scoreLabel);
  scoreSection.appendChild(scoreValue);

  profileCard.appendChild(avatarContainer);
  profileCard.appendChild(userInfo);
  profileCard.appendChild(scoreSection);

  header.appendChild(titleSection);
  header.appendChild(profileCard);

  const main = createElement('main', 'grid grid-cols-1 md:grid-cols-3 gap-8 relative z-20');
  
  const game1 = createGameCard(
    'XO_VOID',
    'Strategic territorial dominance simulator. Outsmart the machine in a 3x3 neon containment grid.',
    'Grid3X3',
    'cyan',
    () => onNavigate('XO'),
    'https://picsum.photos/seed/xo/600/400'
  );
  
  const game2 = createGameCard(
    'NEURAL_LINK',
    'Test your biological storage buffers. Match the encoded artifacts before the connection desyncs.',
    'Brain',
    'pink',
    () => onNavigate('MEMORY'),
    'https://picsum.photos/seed/memory/600/400'
  );
  
  const game3 = createGameCard(
    'RIFT_DRIVE',
    'Full-sensory combat mission. Breach the digital perimeter and survive the synth-wave onslaught.',
    'Rocket',
    'purple',
    () => onNavigate('NEON_RIFT'),
    'https://picsum.photos/seed/rift/600/400'
  );

  main.appendChild(game1);
  main.appendChild(game2);
  main.appendChild(game3);

  const footer = createElement('footer', 'mt-20 flex justify-center gap-12 relative z-20');
  
  const rankings = createElement('div', 'flex items-center gap-2 opacity-40 hover:opacity-100 transition-opacity cursor-pointer');
  rankings.appendChild(createIcon('BarChart', 18));
  rankings.appendChild(createElement('span', 'text-xs uppercase tracking-widest font-bold', 'Global_Rankings'));

  const settings = createElement('div', 'flex items-center gap-2 opacity-40 hover:opacity-100 transition-opacity cursor-pointer');
  settings.appendChild(createIcon('Settings', 18));
  settings.appendChild(createElement('span', 'text-xs uppercase tracking-widest font-bold', 'Terminal_Settings'));

  const profile = createElement('div', 'flex items-center gap-2 opacity-40 hover:opacity-100 transition-opacity cursor-pointer');
  profile.onclick = () => onNavigate('PROFILE');
  profile.appendChild(createIcon('User', 18));
  profile.appendChild(createElement('span', 'text-xs uppercase tracking-widest font-bold', 'Profile_Manager'));

  footer.appendChild(rankings);
  footer.appendChild(settings);
  footer.appendChild(profile);

  container.appendChild(orb1);
  container.appendChild(orb2);
  container.appendChild(header);
  container.appendChild(main);
  container.appendChild(footer);

  return container;
}

// ============================================
// TIC TAC TOE COMPONENT
// ============================================

function TicTacToeGame(onBack, updateStats) {
  let board = Array(9).fill(null);
  let isXNext = true;
  let winner = null;
  let isThinking = false;
  let container = null;
  let boardContainer = null;
  let statusText = null;
  let winnerMessage = null;

  function checkWinner(squares) {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (const [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return squares.includes(null) ? null : 'Draw';
  }

  function minimax(squares, depth, isMaximizing) {
    const result = checkWinner(squares);
    if (result === 'O') return 10 - depth;
    if (result === 'X') return depth - 10;
    if (result === 'Draw') return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'O';
          const score = minimax(squares, depth + 1, false);
          squares[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'X';
          const score = minimax(squares, depth + 1, true);
          squares[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }

  function getBestMove(squares) {
    let bestScore = -Infinity;
    let move = -1;
    for (let i = 0; i < 9; i++) {
      if (squares[i] === null) {
        squares[i] = 'O';
        const score = minimax(squares, 0, false);
        squares[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }

  function handleClick(i) {
    if (winner || board[i] || !isXNext || isThinking) return;
    board[i] = 'X';
    isXNext = false;
    render();
    
    setTimeout(() => {
      if (!winner) {
        isThinking = true;
        render();
        setTimeout(() => {
          const bestMove = getBestMove([...board]);
          if (bestMove !== -1) {
            board[bestMove] = 'O';
          }
          isXNext = true;
          isThinking = false;
          render();
          
          const result = checkWinner(board);
          if (result) {
            winner = result;
            if (result === 'X') updateStats(true);
            else if (result === 'O') updateStats(false);
            render();
          }
        }, 600);
      }
    }, 100);
  }

  function reset() {
    board = Array(9).fill(null);
    isXNext = true;
    winner = null;
    isThinking = false;
    render();
  }

  function render() {
    if (!container) {
      container = createElement('div', 'flex flex-col items-center justify-center min-h-screen p-4');
      
      const backBtn = createElement('button', 'absolute top-8 left-8 flex items-center gap-2 text-cyan-400 hover:text-white transition-colors uppercase tracking-widest font-bold text-sm');
      backBtn.onclick = onBack;
      backBtn.appendChild(createIcon('ArrowLeft', 18));
      backBtn.appendChild(document.createTextNode(' Exit_Simulation'));
      
      const header = createElement('div', 'text-center mb-12');
      const title = createElement('h2', 'text-4xl font-orbitron font-bold mb-2', 'XO_VOID');
      const statusContainer = createElement('div', 'flex flex-col gap-1');
      
      statusText = createElement('p', 'text-sm uppercase tracking-widest h-6 transition-all');
      const indicators = createElement('div', 'flex justify-center gap-4 mt-2');
      const xIndicator = createElement('div', 'px-3 py-1 text-[10px] font-bold border rounded', 'X: YOU');
      const oIndicator = createElement('div', 'px-3 py-1 text-[10px] font-bold border rounded', 'O: AI');
      indicators.appendChild(xIndicator);
      indicators.appendChild(oIndicator);
      
      statusContainer.appendChild(statusText);
      statusContainer.appendChild(indicators);
      header.appendChild(title);
      header.appendChild(statusContainer);
      
      boardContainer = createElement('div', 'grid grid-cols-3 gap-4 w-full max-md:max-w-xs relative');
      
      container.appendChild(backBtn);
      container.appendChild(header);
      container.appendChild(boardContainer);
    }

    // Update status text
    if (winner) {
      statusText.textContent = winner === 'Draw' ? 'Neutralize_Draw' : `Winner: ${winner === 'X' ? 'Operator' : 'Machine'}`;
      statusText.className = 'text-sm uppercase tracking-widest h-6 transition-all text-white';
    } else {
      statusText.textContent = isThinking ? 'Machine_Analyzing...' : 'Operator_Turn';
      statusText.className = `text-sm uppercase tracking-widest h-6 transition-all ${isXNext ? 'text-cyan-400' : 'text-pink-500'}`;
    }

    // Clear and rebuild board
    boardContainer.innerHTML = '';
    
    board.forEach((cell, i) => {
      const cellEl = createElement('div', `h-24 md:h-32 flex items-center justify-center text-5xl font-orbitron font-black rounded-xl cursor-pointer glass-panel border-2 transition-all duration-300 ${cell === 'X' ? 'neon-text-cyan border-cyan-400 bg-cyan-400/5' : cell === 'O' ? 'neon-text-pink border-pink-500 bg-pink-500/5' : 'border-white/10 hover:border-white/40'} ${(isThinking || !isXNext) && cell === null ? 'cursor-wait' : ''}`);
      cellEl.textContent = cell || '';
      cellEl.onclick = () => handleClick(i);
      boardContainer.appendChild(cellEl);
    });

    if (isThinking) {
      const overlay = createElement('div', 'absolute inset-0 bg-black/10 pointer-events-none rounded-xl');
      boardContainer.appendChild(overlay);
    }

    // Winner message
    if (winner && !winnerMessage) {
      winnerMessage = createElement('div', 'flex flex-col items-center animate-in fade-in zoom-in duration-300');
      const msg = createElement('p', 'mt-8 text-lg font-orbitron uppercase text-white/80');
      msg.textContent = winner === 'X' ? 'IMPOSSIBLE_BREACH_DETECTED' : winner === 'O' ? 'SYSTEM_INTEGRITY_MAINTAINED' : 'STALEMATE_PROTOCOL';
      
      const resetBtn = createElement('button', 'mt-6 flex items-center gap-3 px-8 py-3 bg-cyan-400 text-slate-900 font-orbitron font-bold rounded-lg hover:scale-105 active:scale-95 transition-all');
      resetBtn.style.boxShadow = '0 0 20px rgba(34,211,238,0.4)';
      resetBtn.onclick = reset;
      resetBtn.appendChild(createIcon('RefreshCw', 20));
      resetBtn.appendChild(document.createTextNode(' REBOOT_SYSTEM'));
      
      winnerMessage.appendChild(msg);
      winnerMessage.appendChild(resetBtn);
      container.appendChild(winnerMessage);
    } else if (!winner && winnerMessage) {
      winnerMessage.remove();
      winnerMessage = null;
    }

    return container;
  }

  return render();
}

// ============================================
// MEMORY GAME COMPONENT
// ============================================

function MemoryGameComponent(onBack, updateStats) {
  let cards = [];
  let flipped = [];
  let moves = 0;
  let time = 0;
  let isLocked = false;
  let gameWon = false;
  let isStarted = false;
  let timerRef = null;
  let container = null;
  let winModal = null;

  function initGame() {
    const deck = shuffle([...SYMBOLS, ...SYMBOLS])
      .map((symbol, index) => ({ id: index, symbol, isMatched: false }));
    cards = deck;
    flipped = [];
    moves = 0;
    time = 0;
    isLocked = false;
    gameWon = false;
    isStarted = false;
    if (timerRef) clearInterval(timerRef);
    timerRef = null;
    render();
  }

  function handleCardClick(id) {
    if (isLocked || flipped.includes(id) || cards[id].isMatched || flipped.length >= 2) return;
    if (!isStarted) {
      isStarted = true;
      timerRef = setInterval(() => {
        time++;
        render();
      }, 1000);
    }
    flipped.push(id);
    render();

    if (flipped.length === 2) {
      isLocked = true;
      moves++;
      const [firstId, secondId] = flipped;
      if (cards[firstId].symbol === cards[secondId].symbol) {
        setTimeout(() => {
          cards[firstId].isMatched = true;
          cards[secondId].isMatched = true;
          flipped = [];
          isLocked = false;
          render();
          
          if (cards.every(c => c.isMatched)) {
            gameWon = true;
            if (timerRef) clearInterval(timerRef);
            timerRef = null;
            render();
          }
        }, 500);
      } else {
        setTimeout(() => {
          flipped = [];
          isLocked = false;
          render();
        }, 1000);
      }
    }
  }

  function render() {
    if (!container) {
      container = createElement('div', 'flex flex-col items-center justify-center min-h-screen p-4 relative overflow-hidden');
      
      const topBar = createElement('div', 'absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent opacity-50');
      
      const backBtn = createElement('button', 'absolute top-8 left-8 text-cyan-400 flex items-center gap-2 font-bold uppercase tracking-widest text-sm hover:text-white transition-all group');
      backBtn.onclick = onBack;
      backBtn.appendChild(createIcon('ArrowLeft', 18));
      backBtn.appendChild(document.createTextNode(' HUB_RETURN'));
      
      const header = createElement('div', 'text-center mb-8 relative z-10');
      const badge = createElement('div', 'inline-flex items-center gap-2 mb-2 px-3 py-1 border border-pink-500/30 rounded-full bg-pink-500/5');
      badge.appendChild(createIcon('Terminal', 12, 'text-pink-500'));
      badge.appendChild(createElement('span', 'text-[10px] font-orbitron text-pink-500 uppercase tracking-widest', 'Neural_Synapse_Test'));
      const title = createElement('h2', 'text-5xl font-orbitron font-black text-white mb-2 italic tracking-tighter', 'NEURAL_LINK');
      const stats = createElement('div', 'flex justify-center gap-12 text-xs uppercase tracking-[0.2em]');
      
      const attemptsDiv = createElement('div', 'flex flex-col');
      attemptsDiv.appendChild(createElement('span', 'opacity-40', 'Attempts'));
      const attemptsValue = createElement('span', 'text-xl text-white font-orbitron font-bold', moves.toString());
      attemptsDiv.appendChild(attemptsValue);
      
      const durationDiv = createElement('div', 'flex flex-col');
      durationDiv.appendChild(createElement('span', 'opacity-40', 'Duration'));
      const durationValue = createElement('span', 'text-xl text-white font-orbitron font-bold flex items-center gap-1');
      durationValue.appendChild(createIcon('Timer', 14));
      durationValue.appendChild(document.createTextNode(` ${formatTime(time)}`));
      durationDiv.appendChild(durationValue);
      
      const statusDiv = createElement('div', 'flex flex-col');
      statusDiv.appendChild(createElement('span', 'opacity-40', 'Sync_Status'));
      const statusValue = createElement('span', `text-xl font-orbitron font-bold ${isLocked ? 'text-yellow-400 animate-pulse' : 'text-green-400'}`);
      statusValue.textContent = isLocked ? 'ANALYZING' : 'READY';
      statusDiv.appendChild(statusValue);
      
      stats.appendChild(attemptsDiv);
      stats.appendChild(durationDiv);
      stats.appendChild(statusDiv);
      
      header.appendChild(badge);
      header.appendChild(title);
      header.appendChild(stats);
      
      const cardsGrid = createElement('div', 'grid grid-cols-4 gap-4 w-full max-w-lg perspective-[1000px] relative z-10');
      cardsGrid.id = 'memory-cards-grid';
      
      const controls = createElement('div', 'mt-12 flex gap-4');
      const resetBtn = createElement('button', 'flex items-center gap-2 text-pink-500 border border-pink-500/50 px-8 py-3 rounded-lg uppercase font-orbitron font-bold text-xs tracking-widest hover:bg-pink-500 hover:text-white transition-all shadow-lg');
      resetBtn.onclick = initGame;
      resetBtn.appendChild(createIcon('RefreshCw', 14));
      resetBtn.appendChild(document.createTextNode(' REBOOT_GRID'));
      controls.appendChild(resetBtn);
      
      container.appendChild(topBar);
      container.appendChild(backBtn);
      container.appendChild(header);
      container.appendChild(cardsGrid);
      container.appendChild(controls);
    }

    // Update stats
    const attemptsValue = container.querySelector('.text-xl.text-white');
    if (attemptsValue) attemptsValue.textContent = moves.toString();
    
    const durationValue = container.querySelector('.flex.items-center.gap-1');
    if (durationValue) {
      durationValue.innerHTML = '';
      durationValue.appendChild(createIcon('Timer', 14));
      durationValue.appendChild(document.createTextNode(` ${formatTime(time)}`));
    }
    
    const statusValue = container.querySelector('.text-xl.font-orbitron.font-bold');
    if (statusValue) {
      statusValue.textContent = isLocked ? 'ANALYZING' : 'READY';
      statusValue.className = `text-xl font-orbitron font-bold ${isLocked ? 'text-yellow-400 animate-pulse' : 'text-green-400'}`;
    }

    // Render cards
    const cardsGrid = container.querySelector('#memory-cards-grid');
    if (cardsGrid) {
      cardsGrid.innerHTML = '';
      cards.forEach((card) => {
        const isFlipped = flipped.includes(card.id) || card.isMatched;
        const cardWrapper = createElement('div', 'aspect-square relative cursor-pointer group');
        cardWrapper.style.transformStyle = 'preserve-3d';
        cardWrapper.style.perspective = '1000px';
        
        const cardInner = createElement('div', 'w-full h-full relative cursor-pointer');
        cardInner.style.transformStyle = 'preserve-3d';
        cardInner.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        cardInner.style.transform = isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)';
        cardInner.style.willChange = 'transform';
        
        const cardBack = createElement('div', 'absolute inset-0 glass-panel border border-white/10 rounded-xl flex items-center justify-center group-hover:border-pink-500/50 group-hover:bg-pink-500/5 transition-all');
        cardBack.style.backfaceVisibility = 'hidden';
        cardBack.style.webkitBackfaceVisibility = 'hidden';
        cardBack.style.transform = 'rotateY(0deg)';
        cardBack.style.webkitTransform = 'rotateY(0deg)';
        cardBack.appendChild(createIcon('Brain', 32, 'text-pink-500/20 group-hover:text-pink-500/50 group-hover:scale-110 transition-all'));
        
        const cardFront = createElement('div', `absolute inset-0 border-2 rounded-xl flex items-center justify-center text-4xl shadow-inner ${card.isMatched ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.4)]' : 'bg-pink-500/20 border-pink-500'}`);
        cardFront.style.backfaceVisibility = 'hidden';
        cardFront.style.webkitBackfaceVisibility = 'hidden';
        cardFront.style.transform = 'rotateY(180deg)';
        cardFront.style.webkitTransform = 'rotateY(180deg)';
        cardFront.textContent = card.symbol;
        
        cardInner.appendChild(cardBack);
        cardInner.appendChild(cardFront);
        cardWrapper.appendChild(cardInner);
        cardWrapper.onclick = () => handleCardClick(card.id);
        cardsGrid.appendChild(cardWrapper);
      });
    }

    // Win modal
    if (gameWon && !winModal) {
      winModal = createElement('div', 'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xl');
      const modalContent = createElement('div', 'text-center p-12 glass-panel border border-cyan-400/50 rounded-3xl max-w-md w-full');
      modalContent.style.boxShadow = '0 0 100px rgba(34,211,238,0.2)';
      
      modalContent.appendChild(createIcon('Trophy', 64, 'mx-auto text-cyan-400 mb-6 animate-bounce'));
      const title = createElement('h3', 'text-4xl font-orbitron font-black text-white mb-2 tracking-tighter uppercase italic', 'SYNAPSE_BREACH');
      const subtitle = createElement('p', 'text-cyan-400/70 mb-8 uppercase tracking-[0.2em] text-xs', 'Full cognitive synchronization achieved');
      
      const statsBox = createElement('div', 'flex justify-around mb-12 p-4 bg-white/5 rounded-2xl border border-white/10');
      const movesDiv = createElement('div');
      movesDiv.appendChild(createElement('p', 'text-[10px] opacity-50 uppercase mb-1', 'Moves'));
      movesDiv.appendChild(createElement('p', 'text-2xl font-orbitron font-bold', moves.toString()));
      const divider = createElement('div', 'border-l border-white/10');
      const timeDiv = createElement('div');
      timeDiv.appendChild(createElement('p', 'text-[10px] opacity-50 uppercase mb-1', 'Time'));
      timeDiv.appendChild(createElement('p', 'text-2xl font-orbitron font-bold', formatTime(time)));
      statsBox.appendChild(movesDiv);
      statsBox.appendChild(divider);
      statsBox.appendChild(timeDiv);
      
      const buttons = createElement('div', 'flex flex-col gap-3');
      const collectBtn = createElement('button', 'w-full py-4 bg-cyan-400 text-slate-900 font-orbitron font-black rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all');
      collectBtn.textContent = 'COLLECT_CREDITS & RETURN';
      collectBtn.onclick = () => {
        updateStats(moves, time);
        onBack();
      };
      const playAgainBtn = createElement('button', 'w-full py-3 border border-white/20 text-white font-orbitron font-bold rounded-xl hover:bg-white/5 transition-all text-sm');
      playAgainBtn.textContent = 'PLAY_AGAIN';
      playAgainBtn.onclick = initGame;
      buttons.appendChild(collectBtn);
      buttons.appendChild(playAgainBtn);
      
      modalContent.appendChild(title);
      modalContent.appendChild(subtitle);
      modalContent.appendChild(statsBox);
      modalContent.appendChild(buttons);
      winModal.appendChild(modalContent);
      container.appendChild(winModal);
    }

    return container;
  }

    initGame();
  return container;
}

// ============================================
// NEON RIFT GAME COMPONENT
// ============================================

function NeonRiftGame(onBack, onGameOver) {
  let container = null;
  let canvas = null;
  let ctx = null;
  let hudState = { score: 0, health: 100, level: 1 };
  let isPaused = false;
  let advice = "INITIALIZING ADVISOR...";
  let isAdviceOpen = false;
  let loadingAdvice = false;
  let animationId = null;
  let cleanupFunctions = [];

  const gameState = {
    player: { x: 400, y: 500, size: 28, lastShot: 0 },
    enemies: [],
    bullets: [],
    lastSpawn: 0,
    keys: {},
    startTime: Date.now(),
    score: 0,
    health: 100,
    level: 1,
    gameOverTriggered: false,
    isFiring: false
  };

  async function requestAdvice() {
    loadingAdvice = true;
    render();
    const { score, health, level, enemies } = gameState;
    const context = `Player score: ${score}, health: ${health}, level: ${level}. Enemies on screen: ${enemies.length}.`;
    const tip = await getTacticalAdvice(context);
    advice = tip;
    loadingAdvice = false;
    render();
  }

  function update(now) {
    if (isPaused || gameState.gameOverTriggered) return;

    const { player, enemies, bullets, keys, isFiring } = gameState;

    const elapsedSeconds = (now - gameState.startTime) / 1000;
    const targetLevel = Math.floor(elapsedSeconds / 5) + 1;
    if (targetLevel > gameState.level) {
      gameState.level = targetLevel;
      hudState.level = gameState.level;
      render();
    }

    if ((keys['ArrowLeft'] || keys['a']) && player.x > 35) player.x -= 8;
    if ((keys['ArrowRight'] || keys['d']) && player.x < 765) player.x += 8;
    
    const shootCooldown = 180 - (gameState.level * 3);
    const triggerFire = isFiring || keys[' '] || keys['Space'] || keys['w'] || keys['ArrowUp'];
    
    if (triggerFire && now - player.lastShot > Math.max(80, shootCooldown)) {
      bullets.push({ x: player.x, y: player.y - 20, speed: 14 });
      player.lastShot = now;
    }

    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].y -= bullets[i].speed;
      if (bullets[i].y < -20) {
        bullets.splice(i, 1);
      }
    }

    const spawnRate = Math.max(120, 1100 - (gameState.level * 100));
    if (now - gameState.lastSpawn > spawnRate) {
      enemies.push({ 
        x: Math.random() * 720 + 40, 
        y: -40, 
        size: 25 + Math.random() * 20, 
        speed: 2.8 + (gameState.level * 0.5),
        hp: 1 + Math.floor(gameState.level / 4) 
      });
      gameState.lastSpawn = now;
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.y += e.speed;

      const dist = Math.hypot(e.x - player.x, e.y - player.y);
      if (dist < (e.size + player.size) / 2) {
        gameState.health -= 15;
        hudState.health = Math.max(0, gameState.health);
        if (gameState.health <= 0) {
          gameState.gameOverTriggered = true;
          onGameOver(gameState.score);
        }
        enemies.splice(i, 1);
        render();
        continue;
      }

      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        const bDist = Math.hypot(e.x - b.x, e.y - b.y);
        if (bDist < e.size / 2 + 8) {
          e.hp -= 1;
          bullets.splice(j, 1);
          if (e.hp <= 0) {
            gameState.score += (10 * gameState.level);
            hudState.score = gameState.score;
            enemies.splice(i, 1);
            render();
            break;
          }
        }
      }

      if (e.y > 650) enemies.splice(i, 1);
    }
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, 800, 600);
    const { player, enemies, bullets } = gameState;

    ctx.strokeStyle = '#22d3ee11';
    ctx.lineWidth = 1;
    for (let i = 0; i < 800; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 600);
      ctx.stroke();
    }
    for (let i = 0; i < 600; i += 50) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(800, i);
      ctx.stroke();
    }

    ctx.fillStyle = '#22d3ee';
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#22d3ee';
    bullets.forEach(b => {
      ctx.fillRect(b.x - 3, b.y - 10, 6, 20);
    });

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#22d3ee';
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - 20);
    ctx.lineTo(player.x - 20, player.y + 15);
    ctx.lineTo(player.x - 10, player.y + 10);
    ctx.lineTo(player.x + 10, player.y + 10);
    ctx.lineTo(player.x + 20, player.y + 15);
    ctx.closePath();
    ctx.stroke();

    const glowScale = Math.sin(Date.now() / 50) * 5 + 10;
    ctx.fillStyle = '#22d3ee44';
    ctx.beginPath();
    ctx.arc(player.x, player.y + 15, glowScale, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 2;
    enemies.forEach(e => {
      ctx.strokeStyle = '#ec4899';
      ctx.shadowColor = '#ec4899';
      ctx.beginPath();
      const sides = 6;
      const angle = (Math.PI * 2) / sides;
      const rotation = Date.now() / 1000;
      for (let i = 0; i <= sides; i++) {
        const x = e.x + (e.size / 2) * Math.cos(i * angle + rotation);
        const y = e.y + (e.size / 2) * Math.sin(i * angle + rotation);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      
      if (e.hp > 1) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ec489933';
        ctx.fillRect(e.x - 12, e.y - e.size - 8, 24, 4);
        ctx.fillStyle = '#ec4899';
        const maxHp = 1 + Math.floor(gameState.level / 4);
        ctx.fillRect(e.x - 12, e.y - e.size - 8, (e.hp / maxHp) * 24, 4);
      }
    });
    ctx.shadowBlur = 0;
  }

  function gameLoop() {
    update(Date.now());
    draw();
    if (!gameState.gameOverTriggered) {
      animationId = requestAnimationFrame(gameLoop);
    }
  }

  function render() {
    if (!container) {
      container = createElement('div', 'flex flex-col items-center justify-center min-h-screen p-4 bg-slate-950 select-none relative');
      
      // Exit button at top-left (like XO game)
      const exitBtn = createElement('button', 'absolute top-8 left-8 flex items-center gap-2 text-cyan-400 hover:text-white transition-colors uppercase tracking-widest font-bold text-sm z-50');
      exitBtn.onclick = onBack;
      exitBtn.appendChild(createIcon('ArrowLeft', 18));
      exitBtn.appendChild(document.createTextNode(' Exit_Simulation'));
      container.appendChild(exitBtn);
      
      const hud = createElement('div', 'w-full max-w-[800px] mb-4 flex justify-between items-end glass-panel p-6 rounded-t-2xl border-b-0 border-cyan-400/50 relative z-20');
      hud.id = 'neon-rift-hud';
      
      const leftHud = createElement('div', 'flex gap-8');
      const healthDiv = createElement('div');
      healthDiv.appendChild(createElement('p', 'text-[10px] font-orbitron text-cyan-400 uppercase tracking-widest mb-1', 'Vital_Signs'));
      const healthBarContainer = createElement('div', 'w-48 h-3 bg-white/5 border border-white/10 rounded-full overflow-hidden');
      const healthBar = createElement('div', 'h-full bg-gradient-to-r from-cyan-400 to-blue-600 transition-all duration-300');
      healthBar.id = 'health-bar';
      healthBarContainer.appendChild(healthBar);
      healthDiv.appendChild(healthBarContainer);
      
      const scoreDiv = createElement('div', 'flex flex-col');
      scoreDiv.appendChild(createElement('p', 'text-[10px] font-orbitron text-pink-500 uppercase tracking-widest mb-1', 'Score_Counter'));
      const scoreValue = createElement('p', 'text-3xl font-orbitron font-bold text-white leading-none tracking-tighter', '000000');
      scoreValue.id = 'score-value';
      scoreDiv.appendChild(scoreValue);
      
      leftHud.appendChild(healthDiv);
      leftHud.appendChild(scoreDiv);
      
      const rightHud = createElement('div', 'flex gap-4 items-center');
      const levelDiv = createElement('div', 'text-right');
      levelDiv.appendChild(createElement('p', 'text-[10px] font-orbitron text-purple-500 uppercase tracking-widest', 'Sector_Level'));
      const levelValue = createElement('p', 'text-2xl font-orbitron font-bold text-white leading-none', '1');
      levelValue.id = 'level-value';
      levelDiv.appendChild(levelValue);
      
      const pauseBtn = createElement('button', 'p-3 rounded-full border border-white/20 hover:border-cyan-400 transition-colors group bg-black/40');
      pauseBtn.id = 'pause-btn';
      pauseBtn.onclick = () => {
        isPaused = !isPaused;
        if (!isPaused && !gameState.gameOverTriggered) {
          gameLoop();
        }
        render();
      };
      pauseBtn.appendChild(createIcon('Pause', 24, 'group-hover:text-cyan-400'));
      
      rightHud.appendChild(levelDiv);
      rightHud.appendChild(pauseBtn);
      
      hud.appendChild(leftHud);
      hud.appendChild(rightHud);
      
      const gameArea = createElement('div', 'relative group touch-none');
      canvas = createElement('canvas', 'glass-panel border-x border-cyan-400/50 rounded-b-lg cursor-crosshair w-full');
      canvas.width = 800;
      canvas.height = 600;
      canvas.style.boxShadow = '0 0 50px rgba(34,211,238,0.1)';
      ctx = canvas.getContext('2d');
      
      const advicePanel = createElement('div', 'absolute top-4 right-4 z-30 w-64 pointer-events-auto');
      const adviceBtn = createElement('button', 'w-full flex items-center justify-between p-3 glass-panel border border-cyan-400/50 rounded-lg text-xs font-orbitron font-bold uppercase tracking-widest hover:bg-cyan-400/10 transition-all bg-black/40');
      adviceBtn.id = 'advice-btn';
      adviceBtn.onclick = async (e) => {
        e.stopPropagation();
        if (!isAdviceOpen) await requestAdvice();
        isAdviceOpen = !isAdviceOpen;
        render();
      };
      const adviceBtnText = createElement('span', 'flex items-center gap-2');
      adviceBtnText.appendChild(createIcon('Cpu', 14, 'animate-pulse'));
      adviceBtnText.appendChild(document.createTextNode('Tactical_Advisor'));
      const adviceChevron = createElement('span', '', '');
      adviceChevron.id = 'advice-chevron';
      adviceBtn.appendChild(adviceBtnText);
      adviceBtn.appendChild(adviceChevron);
      
      const adviceContent = createElement('div', 'mt-2 p-4 glass-panel border border-cyan-400/30 rounded-lg bg-black/60');
      adviceContent.id = 'advice-content';
      adviceContent.style.display = 'none';
      const adviceText = createElement('p', 'text-sm italic font-medium leading-relaxed', advice);
      adviceText.id = 'advice-text';
      const requestBtn = createElement('button', 'mt-3 text-[10px] uppercase tracking-tighter text-cyan-400 hover:text-white');
      requestBtn.textContent = 'Request_New_Data';
      requestBtn.onclick = async (e) => {
        e.stopPropagation();
        await requestAdvice();
      };
      adviceContent.appendChild(adviceText);
      adviceContent.appendChild(requestBtn);
      
      advicePanel.appendChild(adviceBtn);
      advicePanel.appendChild(adviceContent);
      
      const pauseOverlay = createElement('div', 'absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-40 rounded-b-lg');
      pauseOverlay.id = 'pause-overlay';
      pauseOverlay.style.display = 'none';
      const pauseContent = createElement('div', 'text-center');
      pauseContent.appendChild(createElement('h3', 'text-6xl font-orbitron font-black text-white italic tracking-tighter mb-4', 'SYSTEM_PAUSED'));
      const resumeBtn = createElement('button', 'px-8 py-3 bg-cyan-400 text-slate-900 font-orbitron font-black rounded-lg hover:scale-105 transition-all', 'RESUME_CONTROL');
      resumeBtn.onclick = () => {
        isPaused = false;
        if (!gameState.gameOverTriggered) gameLoop();
        render();
      };
      pauseContent.appendChild(resumeBtn);
      pauseOverlay.appendChild(pauseContent);
      
      gameArea.appendChild(canvas);
      gameArea.appendChild(advicePanel);
      gameArea.appendChild(pauseOverlay);
      
      const footer = createElement('div', 'mt-6 flex justify-between w-full max-w-[800px] opacity-40 text-[10px] font-orbitron uppercase tracking-widest relative z-20');
      const footerLeft = createElement('div', 'flex gap-4');
      footerLeft.appendChild(createElement('span', 'flex items-center gap-1', 'Weapon_System: Online'));
      footerLeft.appendChild(createElement('span', 'flex items-center gap-1', 'Deflector_Grid: Active'));
      footerLeft.appendChild(createElement('span', 'flex items-center gap-1', 'Move & Fire: Touch / Mouse'));
      const abortBtn = createElement('button', 'hover:text-cyan-400 transition-colors border-b border-transparent hover:border-cyan-400', 'Abort_Mission');
      abortBtn.onclick = onBack;
      footer.appendChild(footerLeft);
      footer.appendChild(abortBtn);
      
      container.appendChild(hud);
      container.appendChild(gameArea);
      container.appendChild(footer);

      // Event listeners
      const handleKeyDown = (e) => { gameState.keys[e.key] = true; };
      const handleKeyUp = (e) => { gameState.keys[e.key] = false; };
      const handlePointerMove = (e) => {
        if (!canvas || isPaused) return;
        const rect = canvas.getBoundingClientRect();
        let clientX;
        if ('touches' in e) {
          clientX = e.touches[0].clientX;
        } else {
          clientX = e.clientX;
        }
        const x = (clientX - rect.left) * (800 / rect.width);
        gameState.player.x = Math.max(30, Math.min(770, x));
      };
      const handlePointerDown = () => { gameState.isFiring = true; };
      const handlePointerUp = () => { gameState.isFiring = false; };

      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('touchmove', handlePointerMove, { passive: false });
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.addEventListener('touchstart', handlePointerDown);
      canvas.addEventListener('touchend', handlePointerUp);

      cleanupFunctions.push(() => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('touchmove', handlePointerMove);
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('touchstart', handlePointerDown);
        canvas.removeEventListener('touchend', handlePointerUp);
      });

      gameLoop();
    }

    // Update HUD
    const healthBar = container.querySelector('#health-bar');
    if (healthBar) healthBar.style.width = `${hudState.health}%`;
    
    const scoreValue = container.querySelector('#score-value');
    if (scoreValue) scoreValue.textContent = hudState.score.toString().padStart(6, '0');
    
    const levelValue = container.querySelector('#level-value');
    if (levelValue) levelValue.textContent = hudState.level.toString();
    
    const pauseBtn = container.querySelector('#pause-btn');
    if (pauseBtn) {
      pauseBtn.innerHTML = '';
      pauseBtn.appendChild(createIcon(isPaused ? 'Play' : 'Pause', 24, 'group-hover:text-cyan-400'));
    }
    
    const pauseOverlay = container.querySelector('#pause-overlay');
    if (pauseOverlay) pauseOverlay.style.display = isPaused ? 'flex' : 'none';
    
    const adviceContent = container.querySelector('#advice-content');
    const adviceChevron = container.querySelector('#advice-chevron');
    const adviceText = container.querySelector('#advice-text');
    if (adviceContent) {
      adviceContent.style.display = isAdviceOpen ? 'block' : 'none';
      if (adviceChevron) {
        adviceChevron.innerHTML = '';
        adviceChevron.appendChild(createIcon(isAdviceOpen ? 'ChevronUp' : 'ChevronDown', 14));
      }
      if (adviceText) {
        adviceText.textContent = loadingAdvice ? 'TRANSMITTING...' : advice;
        adviceText.className = `text-sm italic font-medium leading-relaxed ${loadingAdvice ? 'animate-pulse text-cyan-400/50' : 'text-cyan-200'}`;
      }
    }

    return container;
  }

  const result = render();
  
  // Cleanup function
  result.cleanup = () => {
    if (animationId) cancelAnimationFrame(animationId);
    cleanupFunctions.forEach(fn => fn());
  };

  return result;
}

// ============================================
// PROFILE COMPONENT
// ============================================

function ProfileComponent(user, onUpdate, onBack) {
  let activeTab = 'INFO';
  let formData = { username: user.username, avatar: user.avatar };
  let container = null;
  let contentArea = null;

  function handleSave() {
    onUpdate({ ...user, ...formData });
  }

  function render() {
    if (!container) {
      container = createElement('div', 'min-h-screen p-8 md:p-12 max-w-4xl mx-auto');
      
      const backBtn = createElement('button', 'flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-widest text-sm mb-12 hover:text-white transition-colors');
      backBtn.onclick = onBack;
      backBtn.appendChild(createIcon('ArrowLeft', 18));
      backBtn.appendChild(document.createTextNode(' HUB_NAVIGATOR'));
      
      const layout = createElement('div', 'flex flex-col md:flex-row gap-12');
      
      const sidebar = createElement('div', 'w-full md:w-64 flex flex-col gap-2');
      const infoBtn = createElement('button', 'flex items-center gap-3 p-4 rounded-xl border text-sm font-orbitron font-bold transition-all');
      infoBtn.id = 'tab-info';
      infoBtn.onclick = () => { activeTab = 'INFO'; render(); };
      infoBtn.appendChild(createIcon('Shield', 18));
      infoBtn.appendChild(document.createTextNode(' Operator_Info'));
      
      const statsBtn = createElement('button', 'flex items-center gap-3 p-4 rounded-xl border text-sm font-orbitron font-bold transition-all');
      statsBtn.id = 'tab-stats';
      statsBtn.onclick = () => { activeTab = 'STATS'; render(); };
      statsBtn.appendChild(createIcon('Database', 18));
      statsBtn.appendChild(document.createTextNode(' Neural_Stats'));
      
      const settingsBtn = createElement('button', 'flex items-center gap-3 p-4 rounded-xl border text-sm font-orbitron font-bold transition-all');
      settingsBtn.id = 'tab-settings';
      settingsBtn.onclick = () => { activeTab = 'SETTINGS'; render(); };
      settingsBtn.appendChild(createIcon('Gamepad2', 18));
      settingsBtn.appendChild(document.createTextNode(' System_Prefs'));
      
      sidebar.appendChild(infoBtn);
      sidebar.appendChild(statsBtn);
      sidebar.appendChild(settingsBtn);
      
      contentArea = createElement('div', 'flex-1 glass-panel p-8 rounded-2xl border border-white/10');
      contentArea.id = 'profile-content';
      
      layout.appendChild(sidebar);
      layout.appendChild(contentArea);
      
      container.appendChild(backBtn);
      container.appendChild(layout);
    }

    // Update tab buttons
    ['info', 'stats', 'settings'].forEach(tab => {
      const btn = container.querySelector(`#tab-${tab}`);
      if (btn) {
        const isActive = activeTab === tab.toUpperCase();
        btn.className = `flex items-center gap-3 p-4 rounded-xl border text-sm font-orbitron font-bold transition-all ${isActive ? 'bg-cyan-400 text-slate-950 border-cyan-400' : 'glass-panel border-white/10 hover:border-white/30 text-white'}`;
      }
    });

    // Render content
    contentArea.innerHTML = '';
    
    if (activeTab === 'INFO') {
      const infoContent = createElement('div', 'space-y-8');
      infoContent.appendChild(createElement('h2', 'text-3xl font-orbitron font-bold border-b border-white/10 pb-4', 'Operator_Identity'));
      
      const formRow = createElement('div', 'flex items-center gap-8');
      const avatarContainer = createElement('div', 'relative group');
      const avatar = createElement('img', 'w-24 h-24 rounded-2xl border-2 border-cyan-400');
      avatar.src = formData.avatar;
      avatar.alt = 'Avatar';
      avatar.style.boxShadow = '0 0 20px rgba(34,211,238,0.2)';
      const avatarOverlay = createElement('div', 'absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl cursor-pointer');
      avatarOverlay.appendChild(createElement('p', 'text-[10px] font-bold uppercase', 'Change'));
      avatarContainer.appendChild(avatar);
      avatarContainer.appendChild(avatarOverlay);
      
      const formFields = createElement('div', 'flex-1 space-y-4');
      const usernameField = createElement('div');
      usernameField.appendChild(createElement('label', 'block text-[10px] uppercase font-bold text-cyan-400 tracking-widest mb-1', 'Codename'));
      const usernameInput = createElement('input', 'w-full bg-black/40 border border-white/10 p-3 rounded-lg font-orbitron focus:border-cyan-400 focus:outline-none transition-colors');
      usernameInput.type = 'text';
      usernameInput.value = formData.username;
      usernameInput.oninput = (e) => { formData.username = e.target.value; };
      usernameField.appendChild(usernameInput);
      
      const avatarField = createElement('div');
      avatarField.appendChild(createElement('label', 'block text-[10px] uppercase font-bold text-cyan-400 tracking-widest mb-1', 'Avatar_URL'));
      const avatarInput = createElement('input', 'w-full bg-black/40 border border-white/10 p-3 rounded-lg font-orbitron text-xs focus:border-cyan-400 focus:outline-none transition-colors');
      avatarInput.type = 'text';
      avatarInput.value = formData.avatar;
      avatarInput.oninput = (e) => { 
        formData.avatar = e.target.value;
        avatar.src = e.target.value;
      };
      avatarField.appendChild(avatarInput);
      
      formFields.appendChild(usernameField);
      formFields.appendChild(avatarField);
      
      formRow.appendChild(avatarContainer);
      formRow.appendChild(formFields);
      
      const saveBtn = createElement('button', 'flex items-center gap-2 px-8 py-3 bg-cyan-400 text-slate-900 font-orbitron font-black rounded-lg hover:scale-105 active:scale-95 transition-all');
      saveBtn.onclick = handleSave;
      saveBtn.appendChild(createIcon('Save', 18));
      saveBtn.appendChild(document.createTextNode(' SYNC_RECORDS'));
      
      infoContent.appendChild(formRow);
      infoContent.appendChild(saveBtn);
      contentArea.appendChild(infoContent);
    } else if (activeTab === 'STATS') {
      const statsContent = createElement('div', 'space-y-8');
      statsContent.appendChild(createElement('h2', 'text-3xl font-orbitron font-bold border-b border-white/10 pb-4', 'Neural_Archive'));
      
      const statsGrid = createElement('div', 'grid grid-cols-2 gap-4');
      const stat1 = createElement('div', 'p-6 bg-white/5 rounded-xl border border-white/10');
      stat1.appendChild(createElement('p', 'text-[10px] uppercase font-bold text-pink-500 mb-2', 'Engagements_Total'));
      stat1.appendChild(createElement('p', 'text-4xl font-orbitron font-bold', user.stats.gamesPlayed.toString()));
      
      const stat2 = createElement('div', 'p-6 bg-white/5 rounded-xl border border-white/10');
      stat2.appendChild(createElement('p', 'text-[10px] uppercase font-bold text-cyan-400 mb-2', 'Victories_Recorded'));
      stat2.appendChild(createElement('p', 'text-4xl font-orbitron font-bold', user.stats.totalWins.toString()));
      
      const stat3 = createElement('div', 'p-6 bg-white/5 rounded-xl border border-white/10');
      stat3.appendChild(createElement('p', 'text-[10px] uppercase font-bold text-purple-500 mb-2', 'High_Score_Rift'));
      stat3.appendChild(createElement('p', 'text-4xl font-orbitron font-bold', user.stats.highScore.toString()));
      
      const stat4 = createElement('div', 'p-6 bg-white/5 rounded-xl border border-white/10');
      stat4.appendChild(createElement('p', 'text-[10px] uppercase font-bold text-yellow-500 mb-2', 'Memory_Time'));
      stat4.appendChild(createElement('p', 'text-4xl font-orbitron font-bold', formatTime(user.stats.memoryBestTime)));
      
      statsGrid.appendChild(stat1);
      statsGrid.appendChild(stat2);
      statsGrid.appendChild(stat3);
      statsGrid.appendChild(stat4);
      statsContent.appendChild(statsGrid);
      contentArea.appendChild(statsContent);
    } else if (activeTab === 'SETTINGS') {
      const settingsContent = createElement('div', 'space-y-8');
      settingsContent.appendChild(createElement('h2', 'text-3xl font-orbitron font-bold border-b border-white/10 pb-4', 'System_Kernel'));
      
      const settingsList = createElement('div', 'space-y-6');
      
      const audioSetting = createElement('div', 'flex items-center justify-between');
      const audioLabel = createElement('div', 'flex items-center gap-3');
      audioLabel.appendChild(createIcon('Volume2', 24, 'text-cyan-400'));
      const audioText = createElement('div');
      audioText.appendChild(createElement('p', 'font-bold text-sm', 'Master_Audio'));
      audioText.appendChild(createElement('p', 'text-[10px] opacity-50 uppercase', 'Atmospheric synth levels'));
      audioLabel.appendChild(audioText);
      const audioSlider = createElement('input', 'accent-cyan-400 bg-black/40 h-2 rounded-lg cursor-pointer');
      audioSlider.type = 'range';
      audioSetting.appendChild(audioLabel);
      audioSetting.appendChild(audioSlider);
      
      const scanlineSetting = createElement('div', 'flex items-center justify-between');
      const scanlineLabel = createElement('div', 'flex items-center gap-3');
      scanlineLabel.appendChild(createIcon('Shield', 24, 'text-pink-500'));
      const scanlineText = createElement('div');
      scanlineText.appendChild(createElement('p', 'font-bold text-sm', 'Scanline_Intensity'));
      scanlineText.appendChild(createElement('p', 'text-[10px] opacity-50 uppercase', 'Visual static filter'));
      scanlineLabel.appendChild(scanlineText);
      const scanlineCheck = createElement('input', 'w-6 h-6 rounded border-white/10 text-cyan-400 focus:ring-cyan-400 bg-black');
      scanlineCheck.type = 'checkbox';
      scanlineCheck.checked = true;
      scanlineCheck.readOnly = true;
      scanlineSetting.appendChild(scanlineLabel);
      scanlineSetting.appendChild(scanlineCheck);
      
      settingsList.appendChild(audioSetting);
      settingsList.appendChild(scanlineSetting);
      
      const dangerZone = createElement('div', 'pt-8 border-t border-white/10');
      const wipeBtn = createElement('button', 'flex items-center gap-2 text-red-500 font-bold uppercase tracking-widest text-xs hover:text-red-400 transition-colors');
      wipeBtn.appendChild(createIcon('Trash2', 14));
      wipeBtn.appendChild(document.createTextNode(' Wipe_Terminal_History'));
      dangerZone.appendChild(wipeBtn);
      
      settingsContent.appendChild(settingsList);
      settingsContent.appendChild(dangerZone);
      contentArea.appendChild(settingsContent);
    }

    return container;
  }

  return render();
}

// ============================================
// MAIN RENDER FUNCTION
// ============================================

let currentComponent = null;
let currentCleanup = null;

function render() {
  const root = document.getElementById('root');
  if (!root) return;

  // Cleanup previous component
  if (currentCleanup && typeof currentCleanup === 'function') {
    currentCleanup();
  }
  if (currentComponent && currentComponent.cleanup) {
    currentComponent.cleanup();
  }

  root.innerHTML = '';

  let component = null;
  
  if (appState.currentView === 'HUB') {
    component = renderDashboard(appState.user, (view) => {
      setState({ currentView: view });
    });
  } else if (appState.currentView === 'XO') {
    component = TicTacToeGame(
      () => setState({ currentView: 'HUB' }),
      updateGlobalStats
    );
  } else if (appState.currentView === 'MEMORY') {
    component = MemoryGameComponent(
      () => setState({ currentView: 'HUB' }),
      handleMemoryComplete
    );
  } else if (appState.currentView === 'NEON_RIFT') {
    component = NeonRiftGame(
      () => setState({ currentView: 'HUB' }),
      handleNeonRiftGameOver
    );
  } else if (appState.currentView === 'PROFILE') {
    component = ProfileComponent(
      appState.user,
      (updatedUser) => setState({ user: updatedUser }),
      () => setState({ currentView: 'HUB' })
    );
  }

  if (component) {
    root.appendChild(component);
    currentComponent = component;
  }
}

// ============================================
// INITIALIZE APP
// ============================================

// Set API key if available (from environment or user input)
if (typeof window !== 'undefined') {
  window.GEMINI_API_KEY = window.GEMINI_API_KEY || '';
}

// Initialize app when DOM is ready
function initApp() {
  try {
    console.log('Initializing NEON RIFT: ASCENDANCE...');
    console.log('App state:', appState);
    render();
    console.log('App initialized successfully!');
  } catch (error) {
    console.error('Error initializing app:', error);
    console.error('Stack trace:', error.stack);
    const root = document.getElementById('root');
    if (root) {
      root.innerHTML = `
        <div style="color: white; padding: 40px; font-family: Arial; text-align: center;">
          <h1 style="color: #ec4899;">Error Loading Application</h1>
          <p>${error.message}</p>
          <p style="margin-top: 20px; font-size: 12px; opacity: 0.7;">Check the browser console for more details.</p>
        </div>
      `;
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

