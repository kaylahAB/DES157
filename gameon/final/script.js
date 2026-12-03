(function () {
  'use strict';
  console.log('reading js');

  const setup        = document.querySelector('#setup');
  const table        = document.querySelector('#table');
  const wheel        = document.querySelector('.wheel');
  const infoPanels   = document.querySelectorAll('#info article');
  const backButton   = document.querySelector('#back');
  const tablePlayers = document.querySelectorAll('#players li');
  const quitGame     = document.querySelector('#quit');

  /* menu */
  const menuState = { level: 'main', index: 0, turn: 0 };

  function menuItems() {
    return Array.from(wheel.querySelectorAll('button[data-menu="' + menuState.level + '"]'));
  }

  function updateMenu(shouldFocus) {
    setup.style.setProperty('--turn', menuState.turn + 'deg');

    menuItems().forEach(function (item, i) {
      const selected = i === menuState.index;
      item.tabIndex = selected ? 0 : -1;

      if (selected) {
        item.setAttribute('aria-current', 'true');
        infoPanels.forEach(function (panel) {
          panel.hidden = panel.dataset.info !== item.dataset.info;
        });
        if (shouldFocus) item.focus({ preventScroll: true });
      } else {
        item.removeAttribute('aria-current');
      }
    });
  }

  function showLevel(level) {
    menuState.level = level;
    menuState.index = 0;
    menuState.turn = Math.round(menuState.turn / 360) * 360;

    wheel.querySelectorAll('button').forEach(function (item) {
      item.hidden = item.dataset.menu !== level;
    });

    backButton.hidden = level === 'main';
    updateMenu(false);
  }

  function selectItem(i, shouldFocus) {
    const count = menuItems().length;
    let step = ((i - menuState.index) % count + count) % count;
    if (step === count - 1) step = -1;

    menuState.turn -= step * 120;
    menuState.index = i;
    updateMenu(shouldFocus);
  }

  function moveSelection(direction) {
    const count = menuItems().length;
    selectItem((menuState.index + direction + count) % count, true);
  }

  function showTable(playerCount) {
    tablePlayers.forEach(function (player, i) {
      player.hidden = i >= playerCount;
    });

    setup.hidden = true;
    table.hidden = false;
    document.body.classList.add('playing');

    startGame(playerCount);                     
  }

  function showTitle() {
    stopEverything();                             
    table.hidden = true;
    setup.hidden = false;
    document.body.classList.remove('playing');
    showLevel('main');
    menuItems()[0].focus({ preventScroll: true });
  }

  const message     = document.querySelector('#message');
  const actions     = document.querySelector('#actions');
  const chamberText = document.querySelector('#chamber');
  const revolverImg = document.querySelector('#revolver img');
  const diceBox     = document.querySelector('#dice');
  const diceImgs    = document.querySelectorAll('#dice img');

  /* sounds */
  const diceSound = new Audio('sound/dice roll.wav');
  const gunSound  = new Audio('sound/gunshot.wav');

  function playSound(sound) {
    sound.currentTime = 0;
    sound.play().catch(function () {
    });
  }

  function stopSound(sound) {
    sound.pause();
    sound.currentTime = 0;
  }

  const COLORS = ['red', 'blue', 'green', 'yellow'];
  let players = [];        
  let current = 0;         
  let chambers = 6;       
  let diceTimer = null;
  const timers = [];

  function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  function randomDie() {
    return Math.floor(Math.random() * 6) + 1;
  }

  function say(text) {
    message.textContent = text;
  }

  function setDie(img, number) {
    img.src = 'images/' + number + 'die.svg';
    img.alt = 'Die showing ' + number;
  }

  function showChamber() {
    chamberText.textContent = 'Gun: 1 in ' + chambers + ' chance of the bullet';
  }

  function wait(ms, whatToDo) {
    timers.push(setTimeout(whatToDo, ms));
  }

  function showButton(text, whatToDo) {
    actions.replaceChildren();
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', whatToDo);
    actions.append(button);
    button.focus({ preventScroll: true });
  }

  function stopEverything() {
    timers.forEach(clearTimeout);
    timers.length = 0;
    clearInterval(diceTimer);
    stopSound(diceSound);
    stopSound(gunSound);
    removeEffects();
    actions.replaceChildren();
  }

  function removeEffects() {
    document.querySelectorAll('.confetti, .flash').forEach(function (el) {
      el.remove();
    });
  }

  /* starting a game */

  function startGame(howMany) {
    stopEverything();
    players = [];

    tablePlayers.forEach(function (item, i) {
      const img = item.querySelector('img');
      item.hidden = i >= howMany;
      item.classList.remove('active', 'dead', 'winner');

      img.src = 'images/' + COLORS[i] + 'A.svg';
      img.width = 100;
      img.height = 160;
      img.alt = capitalize(COLORS[i]) + ' player';

      if (i < howMany) {
        players.push({ color: COLORS[i], alive: true, item: item });
      }
    });

    chambers = 6;
    showChamber();
    setDie(diceImgs[0], 1);
    setDie(diceImgs[1], 1);

    current = Math.floor(Math.random() * howMany);  
    setUpTurn();
  }

  /* one turn */

  function setUpTurn() {
    const player = players[current];

    players.forEach(function (p) {
      p.item.classList.toggle('active', p === player);
    });

    say(capitalize(player.color) + ', it\'s your turn.');
    showButton('Roll the dice', rollDice);
  }

  function rollDice() {
    actions.replaceChildren();
    say(capitalize(players[current].color) + ' rolls...');
    playSound(diceSound);

    // shake animation: rotate back and forth
    const shake = diceBox.animate(
      [{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-6deg)' }],
      { duration: 250, iterations: Infinity }
    );

    let ticks = 0;
    diceTimer = setInterval(function () {
      setDie(diceImgs[0], randomDie());          
      setDie(diceImgs[1], randomDie());
      ticks++;

      if (ticks === 10) {
        clearInterval(diceTimer);
        shake.cancel();

        const roll1 = randomDie();           
        const roll2 = randomDie();
        setDie(diceImgs[0], roll1);
        setDie(diceImgs[1], roll2);
        handleRoll(roll1 + roll2);
      }
    }, 100);
  }

  function handleRoll(total) {
    const player = players[current];
    const name = capitalize(player.color);

    if (total === 2) {
      say('Snake eyes! ' + name + ' is blown away.');
      wait(800, function () {
        knockOut(player);
      });
    } else if (total <= 5) {
      say(name + ' rolled ' + total + '. Safe this time.');
      wait(2000, nextTurn);
    } else {
      say(name + ' rolled ' + total + '. Spin the gun...');
      showButton('Spin the gun', spinGun);
    }
  }

  function spinGun() {
    actions.replaceChildren();
    const player = players[current];
    say('The gun spins...');

    revolverImg.animate(
      [{ transform: 'rotate(0deg)' }, { transform: 'rotate(720deg)' }],
      { duration: 1500, easing: 'ease-in-out' }
    );

    wait(1500, function () {
      // Risk function: 1 in chambers chance of being shot
      const bulletWasThere = Math.random() < 1 / chambers;

      if (bulletWasThere) {
        chambers = 6;                            // reloaded
        showChamber();
        knockOut(player);
      } else {
        chambers = chambers - 1;                 // next spin is riskier
        showChamber();
        say('Click. ' + capitalize(player.color) + ' survives.');
        wait(2000, nextTurn);
      }
    });
  }

  function knockOut(player) {
    player.alive = false;
    playSound(gunSound);

    // white flash
    const flash = document.createElement('div');
    flash.className = 'flash';
    flash.setAttribute('aria-hidden', 'true');
    flash.style.cssText = 'position:absolute;inset:0;background:#fff;pointer-events:none;z-index:5;';
    table.append(flash);
    flash.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 400 });
    wait(400, function () {
      flash.remove();
    });

    // lying-down picture
    const img = player.item.querySelector('img');
    img.src = 'images/' + player.color + 'D.svg';
    img.width = 165;
    img.height = 100;
    img.alt = capitalize(player.color) + ' player is out';

    player.item.classList.remove('active');
    player.item.classList.add('dead');

    say(capitalize(player.color) + ' is out!');
    wait(2000, nextTurn);
  }

  function nextTurn() {
    const alive = players.filter(function (p) {
      return p.alive;
    });

    if (alive.length === 1) {
      win(alive[0]);
      return;
    }

    // next player who is still alive
    do {
      current = (current + 1) % players.length;
    } while (!players[current].alive);

    setUpTurn();
  }

  /* winning */

  function win(player) {
    players.forEach(function (p) {
      p.item.classList.remove('active');
    });
    player.item.classList.add('winner');

    say(capitalize(player.color) + ' is the last one standing and wins!');
    makeConfetti();

    showButton('Play again', function () {
      startGame(players.length);
    });
  }

  function makeConfetti() {
    const colors = ['#e63946', '#3a7bd5', '#3fb950', '#f4c430', '#ffffff'];

    for (let i = 0; i < 80; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.cssText =
        'position:absolute;top:0;width:10px;height:14px;pointer-events:none;z-index:4;' +
        'left:' + Math.random() * 97 + '%;' +
        'background:' + colors[i % colors.length] + ';';
      table.append(piece);

      piece.animate(
        [
          { transform: 'translateY(-30px) rotate(0deg)', opacity: 1 },
          { transform: 'translateY(680px) rotate(720deg)', opacity: 1 }
        ],
        {
          duration: 2000 + Math.random() * 2000,
          delay: Math.random() * 1000,
          easing: 'linear',
          fill: 'both'
        }
      );
    }

    wait(6000, removeEffects);
  }


  /* listeners */

  wheel.querySelectorAll('button').forEach(function (item) {
    item.addEventListener('click', function () {

      if (item.dataset.players) {
        showTable(Number(item.dataset.players));
        return;
      }

      if (item.dataset.info === 'quit') {
        window.location.href = '../../index.html';
        return;
      }

      selectItem(menuItems().indexOf(item), false);

      if (item.dataset.info === 'play') {
        showLevel('players');
        menuItems()[0].focus({ preventScroll: true });
      }
    });
  });

  backButton.addEventListener('click', function () {
    showLevel('main');
    menuItems()[0].focus({ preventScroll: true });
  });

  quitGame.addEventListener('click', function () {
    window.location.href = '../../index.html';
  });

  showLevel('main');

})();