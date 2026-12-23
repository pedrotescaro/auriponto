/**
 * No navegador, o expo-print imprime a tela do app e ignora o documento.
 * Aqui o relatório vai para um quadro escondido e só ele é impresso.
 */
export function printHtml(html: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.title = 'Relatório';
    frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('sandbox', 'allow-same-origin allow-modals');
    // Fora da tela, mas desenhado: com display none alguns navegadores imprimem em branco.
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;';
    const clean = () => setTimeout(() => frame.remove(), 500);
    frame.onload = async () => {
      const page = frame.contentWindow;
      if (!page) {
        frame.remove();
        reject(new Error('O navegador não abriu a janela de impressão.'));
        return;
      }
      await Promise.all(Array.from(page.document.images, (img) => img.decode().catch(() => undefined)));
      page.addEventListener('afterprint', clean, { once: true });
      // Se o navegador não avisar que terminou, o quadro sai depois de um minuto.
      setTimeout(() => frame.remove(), 60000);
      page.focus();
      page.print();
      resolve();
    };
    frame.srcdoc = html;
    document.body.appendChild(frame);
  });
}
