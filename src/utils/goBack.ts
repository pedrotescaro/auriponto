import { router, type Href } from 'expo-router';

/**
 * Volta uma tela. Sem tela anterior (link direto ou página recarregada no navegador),
 * abre a tela-mãe, em vez de o botão não fazer nada.
 */
export function goBack(fallback: Href = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
