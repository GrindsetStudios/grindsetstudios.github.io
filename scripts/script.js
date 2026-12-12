function scrollToTarget(targetId) {
    const element = document.getElementById(targetId);
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition - 100;

    window.scrollBy({
        top: offsetPosition,
        behavior: "smooth"
    });
}

function visibleHeaderModal() {
    const body = document.querySelector("body");
    const burgerButton = body.querySelector(".burger-button").classList;
    const headerMobile = body.querySelector(".header-mobile").style;

    if (burgerButton.contains("burger__active")) {
        burgerButton.remove("burger__active");
        headerMobile.top = "-110vh";
        body.style.overflow = "visible";
    } else {
        burgerButton.add("burger__active");
        headerMobile.top = "0";
        body.style.overflow = "hidden";
    }
}

function testWebP(callback) {
    var webP = new Image();
    webP.onload = webP.onerror = function () {
        callback(webP.height == 2);
    };
    webP.src = "data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA";
}
testWebP(function (support) {
    if (support == true) {
        document.querySelector('body').classList.add('webp');
    } else {
        document.querySelector('body').classList.add('no-webp');
    }
});

/* ---------- Store badges by browser language ---------- */

/**
 * Shows store badges meant for one language, for example data-country="ru".
 * Only the browser languages are checked: nothing is sent to other sites, the IP address is not used.
 * css/main.css hides every [data-country] element until this runs.
 */
function showLocalStoreBadges() {
    // Some WebViews return an empty navigator.languages: then navigator.language is used.
    var langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    document.querySelectorAll('[data-country]').forEach(function (el) {
        var code = el.getAttribute('data-country').toLowerCase();
        var match = langs.some(function (lang) {
            return lang.toLowerCase().split('-')[0] === code;
        });
        // Badges are flex items in the footer, so "block" keeps the layout.
        if (match) el.style.display = 'block';
    });
}

showLocalStoreBadges();

/* ---------- Website statistics (Google Analytics) ---------- */

/**
 * Google Analytics starts on every page at once. "Decline" in the banner turns it off and deletes its cookies.
 * After "Decline" window.gtag does not exist on next pages, so inline handlers call it as "window.gtag && gtag(...)".
 * The choice is kept in localStorage. A new key name asks everyone again (for example, after the banner text changes).
 * Any element with data-cookie-settings (the footer link) opens the banner again.
 */
var GA_ID = 'G-NWWYD4L9S0';
var CONSENT_KEY = 'analytics-consent-v1';
var CONSENT_TEXT = {
    ru: {
        label: 'Настройки cookie',
        text: 'Сайт использует cookie для статистики.',
        policyLink: 'Подробнее',
        policyUrl: '/ru/privacy/#cookies',
        accept: 'Принять',
        decline: 'Отклонить'
    },
    en: {
        label: 'Cookie settings',
        text: 'We use cookies for statistics.',
        policyLink: 'Learn more',
        policyUrl: '/privacy/?lang=en#cookies',
        accept: 'Accept',
        decline: 'Decline'
    }
};
var consentBanner = null;

/** Reads the saved choice: "granted", "denied" or null. Blocked storage counts as no choice. */
function readConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
}

/** Saves the choice. If storage is blocked, the banner simply shows again on the next page. */
function saveConsent(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) { }
}

/** Adds the Google tag to the page. Not called after "Decline". */
function loadAnalytics() {
    if (window.gtag) return; // already loaded on this page
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID, {
        allow_google_signals: false,              // statistics only: no Google signals
        allow_ad_personalization_signals: false,  // and no ad personalization
        cookie_expires: 395 * 24 * 60 * 60        // _ga cookies live 13 months after the last visit
    });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(script);
}

/** Deletes Google Analytics cookies (_ga, _ga_*). GA sets them on the main domain, so both forms are cleared. */
function deleteAnalyticsCookies() {
    document.cookie.split(';').forEach(function (cookie) {
        var name = cookie.split('=')[0].trim();
        if (name.indexOf('_ga') !== 0) return;
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + location.hostname;
    });
}

/** Applies the visitor's choice from the banner. "ga-disable-<ID>" is the official Google switch: GA checks it before each hit. */
function setConsent(value) {
    saveConsent(value);
    consentBanner.hidden = true;
    window['ga-disable-' + GA_ID] = value === 'denied';
    if (value === 'denied') deleteAnalyticsCookies();
    else loadAnalytics();
}

/** Builds the banner once, in the page language (<html lang>), and shows it. */
function showConsentBanner() {
    if (!consentBanner) {
        var t = document.documentElement.lang === 'ru' ? CONSENT_TEXT.ru : CONSENT_TEXT.en;
        consentBanner = document.createElement('div');
        consentBanner.className = 'cookie-banner';
        consentBanner.setAttribute('role', 'dialog');
        consentBanner.setAttribute('aria-label', t.label);
        consentBanner.innerHTML =
            '<p class="cookie-banner__text">' + t.text + ' <a href="' + t.policyUrl + '">' + t.policyLink + '</a></p>' +
            '<div class="cookie-banner__buttons">' +
            '<button type="button" class="cookie-banner__button" data-choice="granted">' + t.accept + '</button>' +
            '<button type="button" class="cookie-banner__button" data-choice="denied">' + t.decline + '</button>' +
            '</div>';
        consentBanner.addEventListener('click', function (event) {
            var choice = event.target.getAttribute('data-choice');
            if (choice) setConsent(choice);
        });
        document.body.appendChild(consentBanner);
    }
    consentBanner.hidden = false;
}

// Start: GA runs unless the visitor declined it.
var savedConsent = readConsent();
if (savedConsent === 'denied') deleteAnalyticsCookies();
else loadAnalytics();
if (!savedConsent) showConsentBanner();

// The footer link "Cookie settings" / "Настройки cookie" opens the banner again.
document.addEventListener('click', function (event) {
    if (!event.target.closest('[data-cookie-settings]')) return;
    event.preventDefault();
    showConsentBanner();
});
