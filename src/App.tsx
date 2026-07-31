import { useEffect, useMemo } from 'react';
import { STRINGS } from './config/defaults';
import {
  isConfiguredUrl,
  isOfficialStoreHost,
  normalizeStoreUrl,
  resolveConfig,
} from './lib/storeLink';
import { useAutoRedirect } from './hooks/useAutoRedirect';
import { useToast } from './hooks/useToast';
import { Footer } from './components/Footer';
import { HeroIcon } from './components/HeroIcon';
import { RedirectHint } from './components/RedirectHint';
import { StatusPill } from './components/StatusPill';
import { StoreCta } from './components/StoreCta';
import { Toast } from './components/Toast';

export type PageState = 'pending' | 'live';

export default function App() {
  const config = useMemo(() => resolveConfig(window.APP_CONFIG), []);
  const configured = isConfiguredUrl(config.STORE_URL);
  const storeUrl = configured ? normalizeStoreUrl(config.STORE_URL) : '';
  const state: PageState = configured ? 'live' : 'pending';

  const { message, showToast } = useToast();
  const remainingSeconds = useAutoRedirect(
    storeUrl,
    configured && config.AUTO_REDIRECT,
    config.AUTO_REDIRECT_DELAY_SECONDS,
  );

  useEffect(() => {
    const title =
      config.APP_NAME + (configured ? STRINGS.titleLive : STRINGS.titlePending);
    document.title = title;
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', title);
    }
  }, [config.APP_NAME, configured]);

  useEffect(() => {
    if (configured && !isOfficialStoreHost(storeUrl)) {
      // Not fatal: short links / marketing redirects are allowed on purpose.
      console.warn(
        '[store-link] STORE_URL does not point to an official Google Play host:',
        storeUrl,
      );
    }
    if (!configured && config.STORE_URL.trim() !== '') {
      console.warn(
        '[store-link] STORE_URL is set but invalid or still a placeholder; ' +
          'keeping "coming soon" mode:',
        config.STORE_URL,
      );
    }
  }, [configured, storeUrl, config.STORE_URL]);

  return (
    <>
      <main className="page">
        <section className="card" aria-labelledby="page-title">
          <HeroIcon />
          <StatusPill state={state} />
          <h1 id="page-title" className="title">
            {state === 'live' ? 'Tudo pronto para você!' : 'Estamos quase lá!'}
          </h1>
          <p className="subtitle">
            {state === 'live' ? (
              <>
                Toque no botão abaixo para abrir a página do app{' '}
                <strong>{config.APP_NAME}</strong> no Google&nbsp;Play e instalar
                gratuitamente no seu celular Android.
              </>
            ) : (
              <>
                O app <strong>{config.APP_NAME}</strong> está em fase final de
                publicação no Google&nbsp;Play. Guarde este link: assim que o app
                for publicado, o botão abaixo levará você direto para a página
                oficial de download.
              </>
            )}
          </p>
          <StoreCta
            state={state}
            storeUrl={storeUrl}
            onPendingClick={() => showToast(STRINGS.comingSoonToast)}
            describedBy={remainingSeconds !== null ? 'redirect-hint' : undefined}
          />
          {remainingSeconds !== null && (
            <RedirectHint remainingSeconds={remainingSeconds} />
          )}
        </section>
        <Footer appName={config.APP_NAME} />
      </main>
      <Toast message={message} />
    </>
  );
}
