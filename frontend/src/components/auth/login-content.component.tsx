'use client';

import LoaderFullScreen from '@components/loader/loader-fullscreen';
import EmptyLayout from '@layouts/empty-layout/empty-layout.component';
import { Button, FormErrorMessage, Logo } from '@sk-web-gui/react';
import { apiURL } from '@utils/api-url';
import { appURL } from '@utils/app-url';
import { PATH } from '@utils/constants';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const autoLogin = false;

const LoginContent: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const { t } = useTranslation();

  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const initialFocusRef = useRef<HTMLButtonElement>(null);

  const isLoggedOut = searchParams.get('loggedout') === '';
  const failMessage = searchParams.get('failMessage');

  const getRedirectPath = () => {
    const searchPath = searchParams.get('path');

    if (pathName && !pathName.includes(PATH.api.login)) return pathName;
    if (searchPath && !/\/login|\/logout/.test(searchPath)) return searchPath;

    return '/';
  };

  const onLogin = useCallback(() => {
    const path = getRedirectPath();

    const url = new URL(apiURL(PATH.api.samlLogin));
    url.search = new URLSearchParams({
      successRedirect: appURL(path),
      failureRedirect: `${appURL()}${PATH.api.login}`,
    }).toString();

    window.location.assign(url.toString());
  }, [searchParams, pathName]);

  useEffect(() => {
    initialFocusRef.current?.focus();

    if (!router) return;

    if (isLoggedOut) {
      router.push('/login');
      setIsLoading(false);
      return;
    }

    if (failMessage === 'NOT_AUTHORIZED' && autoLogin) {
      onLogin();
      return;
    }

    if (failMessage) {
      setErrorMessage(t(`login:errors.${failMessage}`));
    }

    setIsLoading(false);
  }, [failMessage, isLoggedOut, onLogin, router, t]);

  if (isLoading) {
    return (
      <EmptyLayout>
        <LoaderFullScreen />
      </EmptyLayout>
    );
  }

  return (
    <EmptyLayout>
      {/* Same background and header colours as the rest of the app, in both light and dark mode */}
      <div className="min-h-screen bg-background-content">
        <header className="bg-background-content shadow-100 h-[13.6rem] flex items-center px-64">
          <Logo className="h-72" aria-label="Sundsvalls kommun" />
        </header>

        <main id="content" className="flex justify-center pt-72 px-24">
          <div className="w-full max-w-[56rem] bg-background-content border-1 border-divider rounded-cards p-48 flex flex-col gap-24">
            <h1 className="text-h1-md text-dark-primary m-0">{t('login:title')}</h1>
            <p className="text-dark-secondary m-0">{t('login:description')}</p>

            {errorMessage && <FormErrorMessage>{errorMessage}</FormErrorMessage>}

            <Button
              variant="primary"
              className="self-start"
              onClick={onLogin}
              ref={initialFocusRef}
              data-cy="loginButton"
            >
              {errorMessage ? t('login:try_again') : t('login:login')}
            </Button>
          </div>
        </main>
      </div>
    </EmptyLayout>
  );
};

export default LoginContent;
