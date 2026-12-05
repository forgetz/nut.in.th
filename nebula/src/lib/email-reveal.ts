// "Show email" links: any <a href="#email"> turns into a real mailto: link when clicked.
// The address is never in the HTML, so scrapers can't harvest it; only the encoded site.emailCode ships in JS.
import { site } from '../i18n/ui';

const decode = (code: string) => atob(code.split('').reverse().join(''));

document.addEventListener('click', (e) => {
  const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href="#email"]');
  if (!a) return;
  e.preventDefault();
  const address = decode(site.emailCode);
  a.href = `mailto:${address}`;
  a.textContent = address;
  a.focus();
});
