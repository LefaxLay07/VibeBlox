// Player and developer reviews. Put REAL reviews in REVIEWS (with the person's agreement):
//   {name: 'Pseudo', role: 'Développeur solo · tycoon', stars: 5, text: '…', used: 'Chef et délégation', date: '2026-12'}
// While REVIEWS is empty, EXAMPLES are shown, each clearly marked « Exemple », and no average rating is shown.
// As soon as one real review exists, the examples disappear.
(function () {
  const REVIEWS = [];

  const EXAMPLES = [
    {role: 'Développeur solo · tycoon', stars: 5, used: 'Chef et délégation',
     text: 'Je donne la mission au chef, il répartit le travail entre les agents et me fait une synthèse claire à la fin. Je passe mon temps à décider, plus à recopier du code.'},
    {role: 'Petite équipe de 3 · simulateur', stars: 5, used: 'Synchro d’équipe',
     text: 'La synchro GitHub et Team Create, c’était notre plus gros casse-tête. Maintenant chacun ouvre le projet et tout suit, même les objectifs et le bilan de la semaine.'},
    {role: 'Développeuse · obby', stars: 4, used: 'Tests Play filmés',
     text: 'Les agents testent vraiment dans Studio, avec de vrais clics, et je regarde la vidéo du test dans la Bibliothèque. J’aimerais juste encore plus de réglages pour la caméra.'},
    {role: 'Groupe Roblox · 4 jeux', stars: 5, used: 'Tous mes jeux',
     text: 'Voir tous nos jeux sur une seule page, avec les avis des joueurs et un bouton pour demander au chef pourquoi un chiffre baisse : on ne s’en passe plus.'},
    {role: 'Débutant · premier jeu', stars: 5, used: 'Atelier',
     text: 'L’Atelier me pose des questions avant de créer un modèle ou une interface. Pour quelqu’un qui débute, c’est rassurant de voir chaque étape.'},
    {role: 'Scripteur · jeu de combat', stars: 4, used: 'IA locale',
     text: 'J’utilise mon abonnement Claude pour le code et l’IA locale pour les petites tâches. Pratique de pouvoir mélanger les deux dans la même équipe.'}];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const stars = n => `<span class="stars" aria-label="${n} sur 5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
  const HUES = ['#f09b73', '#72d9df', '#bdafe3', '#a1c99b', '#f0c36d', '#e27a6c'];

  function card(r, i, example) {
    const who = example ? r.role : r.name;
    const letter = (example ? '★' : (r.name || '?').trim()[0] || '?').toUpperCase();
    return `<figure class="card rv reveal d${i % 3}">
      ${example ? '<span class="ex">Exemple</span>' : ''}
      <div class="rtop">${stars(r.stars || 5)}${r.used ? `<span class="chip">${esc(r.used)}</span>` : ''}</div>
      <blockquote>${esc(r.text)}</blockquote>
      <figcaption><span class="av" style="background:${HUES[i % HUES.length]}">${esc(letter)}</span>
        <span><b>${esc(who)}</b>${example ? '<small>Avis d’exemple</small>' : `<small>${esc(r.role || '')}${r.date ? ' · ' + esc(r.date) : ''}</small>`}</span></figcaption>
    </figure>`;
  }

  function render() {
    const box = document.querySelector('[data-reviews]');
    if (!box) return;
    const real = REVIEWS.length > 0;
    const list = real ? REVIEWS : EXAMPLES;
    const repo = (window.VB && VB.repo) || 'LefaxLay07/VibeBlox';
    const give = `https://github.com/${repo}/issues/new?title=${encodeURIComponent('Mon avis sur VibeBlox')}`;
    let summary;
    if (real) {
      const avg = REVIEWS.reduce((a, r) => a + (r.stars || 5), 0) / REVIEWS.length;
      summary = `<div class="rsum"><b>${avg.toLocaleString('fr-FR', {maximumFractionDigits: 1})}</b>${stars(Math.round(avg))}<span>${REVIEWS.length} avis</span></div>`;
    } else {
      summary = `<div class="rsum early"><span class="chip hot">Accès anticipé</span><span>Les avis ci-dessous sont des <b>exemples</b>. Les vrais avis des premiers créateurs arriveront ici.</span></div>`;
    }
    box.innerHTML = `${summary}<div class="reviews">${list.map((r, i) => card(r, i, !real)).join('')}</div>
      <p class="rgive"><a class="btn" href="${give}" target="_blank" rel="noopener">✍️ Donner mon avis</a></p>`;
    box.querySelectorAll('.reveal').forEach(el => requestAnimationFrame(() => setTimeout(() => el.classList.add('in'), 60)));
  }

  render();
  window.VBReviews = {REVIEWS};
})();
