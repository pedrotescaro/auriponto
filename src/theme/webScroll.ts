import { Platform, type ViewStyle } from 'react-native';
import { breakpoints } from './tokens';

/**
 * Rolagem vertical de uma página. No navegador, reserva o lugar da barra mesmo quando a
 * lista é curta: sem isso, a página muda de largura ao trocar de aba ou de filtro.
 */
export const pageScroll = (Platform.OS === 'web' ? { scrollbarGutter: 'stable' } : {}) as ViewStyle;

/** Barra fina no computador. Abaixo disso ela some, como no celular. */
export function installWebScroll() {
  if (Platform.OS !== 'web' || typeof document === 'undefined' || document.getElementById('auri-scroll')) return;
  const style = document.createElement('style');
  style.id = 'auri-scroll';
  style.textContent = `*{scrollbar-width:none}
@media (min-width:${breakpoints.desktop}px){*{scrollbar-width:thin;scrollbar-color:rgba(128,128,136,.55) transparent}}`;
  document.head.appendChild(style);
}
