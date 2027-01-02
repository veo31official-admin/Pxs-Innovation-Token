/* PXS site-wide image-save deterrent.
 * This blocks common casual actions only. Public image URLs remain accessible
 * to anyone who knows them; it is not DRM and cannot stop screenshots,
 * browser developer tools, network inspection, or external downloads.
 */
(() => {
  'use strict';
  if (window.__PXS_IMAGE_GUARD__) return;
  window.__PXS_IMAGE_GUARD__ = true;

  const imageTarget = target =>
    target instanceof Element && !!target.closest('img, picture, svg image');

  document.addEventListener('contextmenu', event => {
    if (imageTarget(event.target)) event.preventDefault();
  }, true);

  document.addEventListener('dragstart', event => {
    if (imageTarget(event.target)) event.preventDefault();
  }, true);

  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a[download]') : null;
    if (!link) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  const style = document.createElement('style');
  style.textContent = 'img,picture,svg image{-webkit-user-drag:none;user-drag:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}';
  document.head.appendChild(style);
})();
