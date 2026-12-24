// Accueil : pellicule des derniers événements et chiffres, lus dans la galerie.
// Il suffit d'ajouter les nouveaux albums EN BAS de leur année dans galerie.html.
fetch('galerie/galerie.html', { cache: 'no-cache' })
  .then(response => response.text())
  .then(html => {
    const page = new DOMParser().parseFromString(html, 'text/html');
    const years = [...page.querySelectorAll('.year-section')]
      .filter(section => section.querySelector('a'))
      .sort((a, b) => a.dataset.year.localeCompare(b.dataset.year));

    // Du plus ancien au plus récent ; un groupe dépliable compte pour un événement
    const events = years.flatMap(section => [...section.children]
      .filter(el => el.classList.contains('event'))
      .map(el => {
        const isGroup = el.classList.contains('collapsible');
        const links = [...(isGroup ? el.nextElementSibling : el).querySelectorAll('a')];
        return { title: el.textContent.trim(), year: section.dataset.year, isGroup, links };
      }))
      .filter(event => event.links.length);

    const film = document.querySelector('#dernier-evenement .film');
    events.slice(-3).reverse().forEach((event, index) => {
      const frame = document.createElement('a');
      frame.className = 'frame';
      if (event.isGroup) {
        // Événement avec plusieurs albums : on l'ouvre dans la galerie
        frame.href = 'galerie/galerie.html?' + new URLSearchParams({ annee: event.year, album: event.title });
      } else {
        frame.href = event.links[0].href;
        frame.target = '_blank';
        frame.rel = 'noopener';
      }
      const add = (tag, className, text) => {
        const el = document.createElement(tag);
        el.className = className;
        el.textContent = text;
        frame.append(el);
      };
      if (index === 0) add('span', 'frame-new', 'Nouveau');
      add('h3', '', event.title);
      const count = event.links.length;
      add('span', 'frame-count', count > 1 ? count + ' albums' : 'Voir les photos');
      film.append(frame);
    });
    document.querySelector('#dernier-evenement').hidden = false;

    document.querySelector('#nombre-albums').textContent = page.querySelectorAll('.year-section a').length;
    document.querySelector('#nombre-annees').textContent = years.length;
    document.querySelector('.stats').hidden = false;
  })
  .catch(error => console.log('Galerie indisponible :', error));
