import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// Plum splash for the web/PWA. It is removed from _layout.tsx when the app is ready.
const splashCss = `
  #splash { position: fixed; inset: 0; z-index: 9999; background: #25103B;
    display: flex; align-items: center; justify-content: center; }
  #splash img { width: 140px; height: 140px; border-radius: 32px; }
`;

// Registra el Service Worker (public/sw.js) cuando la página termina de cargar.
const registerSw = `
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function (e) {
        console.warn('Service Worker no registrado', e);
      });
    });
  }
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="es">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>Mis Gastos</title>
        <meta name="theme-color" content="#25103B" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="Mis Gastos" />

        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/images/icon-192-new.png" />

        <style dangerouslySetInnerHTML={{ __html: splashCss }} />
        <ScrollViewStyleReset />
      </head>

      <body>
        <div id="splash">
          <img src="/images/icon-192-new.png" alt="" />
        </div>
        {children}
        <script dangerouslySetInnerHTML={{ __html: registerSw }} />
      </body>
    </html>
  );
}
