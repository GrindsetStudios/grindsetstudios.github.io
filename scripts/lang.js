/**
 * Opens the Russian version of a page for Russian-speaking visitors.
 * The game opens one address for all languages (/privacy/, /terms-of-use/), so the switch happens here.
 *
 * Usage, in <head> of the English page, before the styles:
 *   <script src="/scripts/lang.js" data-ru="/ru/privacy/"></script>
 *
 * Rules:
 * - "?lang=en" in the address keeps the English page. The "English" link on Russian pages adds it.
 * - "?lang=ru" opens the Russian page.
 * - Without "?lang", the first browser language decides: "ru", "ru-RU", "ru-KZ" open the Russian page.
 */
(function () {
    var ruUrl = document.currentScript.getAttribute('data-ru');
    var choice = new URLSearchParams(location.search).get('lang');
    var browserLang = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    var wantsRu = choice ? choice === 'ru' : /^ru\b/i.test(browserLang);

    // replace() keeps the English page out of history, so "Back" does not loop.
    if (wantsRu) location.replace(ruUrl + location.hash);
})();
