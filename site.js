'use strict';
const menu = document.querySelector('.menu-toggle'), nav = document.querySelector('nav'), drop = document.querySelector('.drop-toggle');
menu?.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', open) });
drop?.addEventListener('click', () => { const open = drop.parentElement.classList.toggle('open'); drop.setAttribute('aria-expanded', open) });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); drop.parentElement.classList.remove('open'); drop.setAttribute('aria-expanded', 'false') } });
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const galleries = [...document.querySelectorAll('[data-motion]')].map(el => ({ el, sticky: el.querySelector('.motion-sticky'), view: el.querySelector('.gallery-viewport'), track: el.querySelector('.gallery-track'), bar: el.querySelector('.progress i'), count: el.querySelector('.gallery-counter'), cards: [...el.querySelectorAll('.feature-card')], distance: 0, travel: 0, pinned: false }));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function layout() {
    for (const g of galleries) {
        g.el.classList.remove('pinned', 'static-gallery'); g.el.style.height = ''; g.track.style.transform = ''; g.view.scrollLeft = 0;
        const top = document.querySelector('header').getBoundingClientRect().height;
        g.sticky.style.setProperty('--gallery-top', `${top}px`);
        g.distance = Math.max(0, g.track.scrollWidth - g.view.clientWidth);
        g.pinned = !reduced.matches && g.distance > 1 && g.sticky.offsetHeight <= window.innerHeight - top - 8;
        if (g.pinned) { g.el.classList.add('pinned'); g.travel = g.distance; g.el.style.height = `${g.sticky.offsetHeight + g.travel}px`; }
        else { g.travel = 0; g.el.classList.add('static-gallery'); }
    } render();
}
function update(g, x) { const progress = g.distance ? clamp(x / g.distance, 0, 1) : 0; g.bar.style.width = `${progress * 100}%`; const step = g.cards[0].offsetWidth + 20; const index = progress > .995 ? g.cards.length : Math.min(g.cards.length, Math.floor(x / step + .12) + 1); g.count.textContent = `${String(index).padStart(2, '0')} / ${String(g.cards.length).padStart(2, '0')}`; }
function render() { for (const g of galleries) { if (!g.pinned) continue; const top = parseFloat(getComputedStyle(g.sticky).top) || 0; const x = clamp(top - g.el.getBoundingClientRect().top, 0, g.travel); g.track.style.transform = `translate3d(${-x}px,0,0)`; update(g, x); } }
let pending = false; function requestRender() { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; render() }) } }
window.addEventListener('scroll', requestRender, { passive: true }); window.addEventListener('resize', layout); window.addEventListener('load', layout); reduced.addEventListener('change', layout);
for (const g of galleries) {
    function go(x) { if (!g.pinned) return; const top = parseFloat(getComputedStyle(g.sticky).top) || 0; const start = window.scrollY + g.el.getBoundingClientRect().top - top; window.scrollTo({ top: start + clamp(x, 0, g.distance), behavior: 'instant' }); }
    g.view.addEventListener('keydown', e => { if (!g.pinned || e.target !== g.view) return; if (['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); const top = parseFloat(getComputedStyle(g.sticky).top) || 0; const x = clamp(top - g.el.getBoundingClientRect().top, 0, g.distance); go(x + (e.key === 'ArrowRight' ? 1 : -1) * (g.cards[0].offsetWidth + 20)); } });
    g.track.addEventListener('focusin', e => { if (!g.pinned) return; const card = e.target.closest('.feature-card'); if (!card) return; const left = card.getBoundingClientRect().left - g.view.getBoundingClientRect().left; if (left < 0 || left + card.offsetWidth > g.view.clientWidth) { go(card.offsetLeft); g.view.scrollLeft = 0; } });
}
layout();
const enquiry = document.querySelector('#enquiry'); enquiry?.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(enquiry); const body = `Name: ${f.get('name')}\nEmail: ${f.get('email')}\n\n${f.get('message')}`; location.href = 'mailto:contact@blueraincs.com?subject=' + encodeURIComponent('Website enquiry') + '&body=' + encodeURIComponent(body); enquiry.querySelector('.form-note').textContent = 'Your email draft has been requested. Review it in your email application and send when ready.'; });
