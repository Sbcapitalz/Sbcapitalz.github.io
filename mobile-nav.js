// Native details/summary works even when JavaScript is unavailable.
document.addEventListener('DOMContentLoaded', function () {
    const menu = document.querySelector('.mobile-nav');
    if (!menu) return;

    const toggle = menu.querySelector('summary');
    const panel = menu.querySelector('nav');
    const closeMenu = () => { menu.open = false; };

    panel.addEventListener('click', function (event) {
        if (event.target.closest('a[href]')) closeMenu();
    });

    document.addEventListener('click', function (event) {
        if (menu.open && !menu.contains(event.target)) closeMenu();
    });

    document.addEventListener('focusin', function (event) {
        if (menu.open && !menu.contains(event.target)) closeMenu();
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && menu.open) {
            event.preventDefault();
            closeMenu();
            toggle.focus();
        }
    });

    window.addEventListener('pageshow', closeMenu);
    const mobile = window.matchMedia('(max-width: 768px)');
    if (mobile.addEventListener) mobile.addEventListener('change', closeMenu);
    else if (mobile.addListener) mobile.addListener(closeMenu);
});
