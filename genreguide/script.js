(function () {
  'use strict';

  const navButtons = document.querySelectorAll('.site-header nav button');
  const scrollButtons = document.querySelectorAll('[data-scroll]');
  const typeCards = document.querySelectorAll('.type');
  const fieldsets = document.querySelectorAll('[data-group]');
  const helpButtons = document.querySelectorAll('[data-help]');
  const accordionItems = document.querySelectorAll('#accordion article');
  const finalItems = document.querySelectorAll('#final-checks li');

  const form = document.querySelector('#brief-form');
  const projectInput = document.querySelector('#project');
  const result = document.querySelector('#your-guide');
  const resultChecks = document.querySelector('#result-checks');
  const modal = document.querySelector('#modal');

  const picked = {
    type: 'pitch',
    audience: 'Publisher',
    tone: 'Persuasive',
    visual: 'Concept-led'
  };

  // NAVIGATION
  function scrollToId(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  for (let i = 0; i < scrollButtons.length; i++) {
    scrollButtons[i].addEventListener('click', function () {
      scrollToId(scrollButtons[i].dataset.scroll);

      for (let j = 0; j < navButtons.length; j++) {
        navButtons[j].classList.remove('active');
      }
      if (scrollButtons[i].parentElement.tagName === 'NAV') {
        scrollButtons[i].classList.add('active');
      }
    });
  }

  // TYPE PICKER
  function selectType(card) {
    picked.type = card.dataset.type;
    result.hidden = true;

    for (let i = 0; i < typeCards.length; i++) {
      typeCards[i].classList.remove('selected');
    }
    card.classList.add('selected');
  }

  for (let i = 0; i < typeCards.length; i++) {
    typeCards[i].addEventListener('click', function () {
      selectType(typeCards[i]);
    });
  }

  selectType(document.querySelector('.type[data-type="pitch"]'));

  // BRIEF FORM 
  function setChoice(group, value) {
    const buttons = document.querySelectorAll('[data-group="' + group + '"] .choices button');
    picked[group] = value;

    for (let i = 0; i < buttons.length; i++) {
      if (buttons[i].textContent === value) {
        buttons[i].classList.add('selected');
      } else {
        buttons[i].classList.remove('selected');
      }
    }
  }

  fieldsets.forEach(function (fieldset) {
    const group = fieldset.dataset.group;
    const buttons = fieldset.querySelectorAll('.choices button');

    for (let i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        setChoice(group, buttons[i].textContent);
      });
    }

    setChoice(group, picked[group]);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    buildResult();
  });

  // BUILD THE RESULT
  function listToHtml(list) {
    let html = '';
    for (let i = 0; i < list.length; i++) {
      html += '<li>' + list[i].innerHTML + '</li>';
    }
    return html;
  }

  function buildResult() {
    const content = document.querySelector('#tpl-' + picked.type).content.firstElementChild;
    const typeName = document.querySelector('.type[data-type="' + picked.type + '"] h3').textContent;
    const steps = content.querySelectorAll('.steps-src > li');
    const tree = content.querySelectorAll('.tree-src > li');
    const checks = content.querySelectorAll('.checks-src > li');
    const tags = [typeName, picked.audience, picked.tone, picked.visual];
    let tagsHtml = '';

    for (let i = 0; i < tags.length; i++) {
      tagsHtml += '<span>' + tags[i] + '</span>';
    }

    document.querySelector('#result-title').textContent = projectInput.value.trim() || 'Untitled project';
    document.querySelector('#result-tags').innerHTML = tagsHtml;
    document.querySelector('#result-headline').textContent = content.dataset.headline;
    document.querySelector('#result-intro').textContent = content.dataset.intro;
    document.querySelector('#result-readout').innerHTML =
      '<span>' + steps.length + ' BUILD STEPS</span>' +
      '<span>' + tree.length + ' FINAL SECTIONS</span>' +
      '<span>' + checks.length + ' QUALITY CHECKS</span>';

    document.querySelector('#result-steps').innerHTML = listToHtml(steps);
    document.querySelector('#result-tree').innerHTML = listToHtml(tree);
    document.querySelector('#checks-label').textContent = 'C / ' + typeName.toUpperCase() + ' QUALITY CHECK';
    resultChecks.innerHTML = listToHtml(checks);
    document.querySelector('#check-total').textContent = checks.length;
    document.querySelector('#check-count').textContent = 0;

    makeChecklist(resultChecks.querySelectorAll('li'), function (done) {
      document.querySelector('#check-count').textContent = done;
    });

    result.hidden = false;
    scrollToId('your-guide');
  }

  // CHECKLISTS
  function makeChecklist(items, whenChanged) {
    function toggle(item) {
      let done = 0;
      item.classList.toggle('done');

      for (let i = 0; i < items.length; i++) {
        if (items[i].classList.contains('done')) {
          done++;
        }
      }
      whenChanged(done);
    }

    for (let i = 0; i < items.length; i++) {
      items[i].tabIndex = 0;
      items[i].addEventListener('click', function () {
        toggle(items[i]);
      });
      items[i].addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggle(items[i]);
        }
      });
    }
  }

  makeChecklist(finalItems, function (done) {
    document.querySelector('#final-count').textContent = done + ' OF 5 COMPLETE';
    document.querySelector('#final-bar').style.width = done * 20 + '%';
  });

  // ACCORDION 
  function closeAll() {
    for (let i = 0; i < accordionItems.length; i++) {
      accordionItems[i].classList.remove('open');
      accordionItems[i].querySelector('button').setAttribute('aria-expanded', 'false');
      accordionItems[i].querySelector('i').textContent = '+';
    }
  }

  for (let i = 0; i < accordionItems.length; i++) {
    accordionItems[i].querySelector('button').addEventListener('click', function () {
      const wasOpen = accordionItems[i].classList.contains('open');

      closeAll();

      if (!wasOpen) {
        accordionItems[i].classList.add('open');
        accordionItems[i].querySelector('button').setAttribute('aria-expanded', 'true');
        accordionItems[i].querySelector('i').textContent = '−';
      }
    });
  }

  // HELP POPUP
  function makeButton(label, className, whenClicked) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', whenClicked);
    return button;
  }

  function openHelp(topic) {
    const text = document.querySelector('#help-text [data-topic="' + topic + '"]').dataset;
    const card = document.querySelector('.type[data-type="' + picked.type + '"]');
    const example = document.querySelector('#modal-example');
    const titles = card.dataset.titles.split('|');

    document.querySelector('#modal-eyebrow').textContent = text.eyebrow;
    document.querySelector('#modal-kicker').textContent = card.querySelector('h3').textContent + ' example';
    document.querySelector('#modal-title').textContent = text.heading;
    document.querySelector('#modal-body').textContent = text.body;
    example.innerHTML = '';

    if (topic === 'title') {
      // title
      titles.forEach(function (title) {
        example.appendChild(makeButton(title, 'pick', function () {
          useHelp('title', title);
        }));
      });
    } else {
      // everything else
      const quote = document.createElement('blockquote');
      quote.textContent = card.dataset.opening;
      example.appendChild(quote);
      example.appendChild(makeButton('Choose ' + card.dataset[topic], 'use', function () {
        useHelp(topic, card.dataset[topic]);
      }));
    }

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function useHelp(topic, value) {
    if (topic === 'title') {
      projectInput.value = value;
    } else {
      setChoice(topic, value);
    }
    closeHelp();
  }

  function closeHelp() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  for (let i = 0; i < helpButtons.length; i++) {
    helpButtons[i].addEventListener('click', function () {
      openHelp(helpButtons[i].dataset.help);
    });
  }

  document.querySelector('#modal-close').addEventListener('click', closeHelp);

  modal.addEventListener('mousedown', function (event) {
    if (event.target === modal) {
      closeHelp();
    }
  });

  window.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !modal.hidden) {
      closeHelp();
    }
  });

})();