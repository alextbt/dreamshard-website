/* Langue : le dernier choix, sinon celle du navigateur. */
(function () {
  var l;
  try { l = localStorage.getItem('ds-lang'); } catch (e) {}
  if (l !== 'fr' && l !== 'en') l = /^fr/i.test(navigator.language) ? 'fr' : 'en';
  document.documentElement.lang = l;
})();
