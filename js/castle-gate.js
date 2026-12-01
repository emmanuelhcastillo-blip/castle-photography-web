/* No routing framework: anchors work with JavaScript off, on a new tab and on back/forward. */
(()=>{
'use strict';
const root=document.documentElement;
const labels={pt:{label:'Outro lado',footer:'Castle Business · Para empresas'},es:{label:'Otro lado',footer:'Castle Business · Para empresas'},en:{label:'Other side',footer:'Castle Business · For businesses'}};
function language(){const l=root.dataset.lang||root.lang.slice(0,2);return Object.hasOwn(labels,l)?l:'pt'}
function sync(){const l=language();for(const e of document.querySelectorAll('[data-gate-label]'))e.textContent=labels[l].label;for(const e of document.querySelectorAll('[data-gate-footer]'))e.textContent=labels[l].footer}
sync();new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang','data-lang']});
function destinationSide(url){try{const u=new URL(url,location.href);if(u.origin!==location.origin)return '';const business=new URL('negocios/',new URL(document.querySelector('[data-castle-gate="photo"]')?'../':'./',location.href)).pathname;const photo=business.replace(/negocios\/$/,'');const p=u.pathname.replace(/index\.html$/,'');return p===business?'business':p===photo?'photo':''}catch{return ''}}
function allowTransition(e,other){if(!e.viewTransition)return;const a=destinationSide(location.href),b=destinationSide(other);if(!a||!b||a===b||matchMedia('(prefers-reduced-motion: reduce)').matches)e.viewTransition.skipTransition()}
addEventListener('pageswap',e=>allowTransition(e,e.activation?.entry?.url));
addEventListener('pagereveal',e=>allowTransition(e,window.navigation?.activation?.from?.url));
// Locale survives cross-navigation through the existing shared castle-lang storage.
// For disabled storage and modified clicks, the real href carries locale after interaction.
document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-castle-gate]');if(!a)return;const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;u.searchParams.set('lang',language());a.href=u.href});
})();
