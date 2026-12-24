// Onglets du Panthéon, créés à partir des sections .promo :
// ajouter une promotion dans le HTML suffit à ajouter son onglet.
const promos = [...document.querySelectorAll('section.promo')];

if (promos.length) {
  const tabs = document.createElement('nav');
  tabs.className = 'promo-tabs';

  const showPromo = index => {
    promos.forEach((promo, i) => { promo.hidden = i !== index; });
    [...tabs.children].forEach((button, i) => button.classList.toggle('active', i === index));
  };

  promos.forEach((promo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Promo ' + promo.querySelector('h2').textContent.match(/\d{4}/)[0];
    button.addEventListener('click', () => showPromo(index));
    tabs.appendChild(button);
  });

  promos[0].before(tabs);
  showPromo(0);
}
