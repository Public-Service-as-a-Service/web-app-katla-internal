'use client';

import { useUserStore } from '@services/user-service/user-service';
import { Avatar, Button, CookieConsent, Footer, Header, Link } from '@sk-web-gui/react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';

interface DefaultLayoutProps {
  children: ReactNode;
  preContent?: ReactNode;
  postContent?: ReactNode;
}

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? 'Web App Starter';
import { startPageUrl } from '@utils/start-page-url';

const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export default function DefaultLayout({ children, preContent, postContent }: DefaultLayoutProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const user = useUserStore(useShallow((state) => state.user));

  const headerTitle = t('layout:header.title');
  const headerSubtitle = t('layout:header.subtitle');

  const setFocusToMain = () => {
    const contentElement = document.getElementById('content');
    contentElement?.focus();
  };

  return (
    <div className="DefaultLayout full-page-layout">
      <NextLink href="#content" onClick={setFocusToMain} accessKey="s" className="next-link-a">
        {t('layout:header.goto_content')}
      </NextLink>

      <Header
        title={headerTitle}
        subtitle={headerSubtitle}
        aria-label={`${headerTitle} ${headerSubtitle}`}
        logoLinkOnClick={() => {
          window.location.assign(startPageUrl);
        }}
        userMenu={
          <div className="flex items-center gap-16">
            <span>SV</span>
            {user.name && <Avatar initials={initialsOf(user.name)} size="sm" rounded />}
            <Button
              variant="tertiary"
              size="sm"
              onClick={() => {
                router.push('/logout');
              }}
            >
              {t('layout:header.logout')}
            </Button>
          </div>
        }

        mobileMenu={
          <Button
            variant="tertiary"
            size="sm"
            onClick={() => {
              router.push('/logout');
            }}
          >
            {t('layout:header.logout')}
          </Button>
        }
      >
        <Link
          href={startPageUrl}
          variant="tertiary"
          strong
          size="sm"
          className="mr-auto ml-32 no-underline hover:underline hidden md:inline-flex mr-auto ml-32 no-underline hover:underline"
        >
          ← {t('layout:header.start_page')}
        </Link>
      </Header>

      {preContent}

      <div className="main-container flex-grow relative w-full flex flex-col">
        <div className="main-content-padding">
          {/* Same side padding and max width as sk-web-gui's Header, so content lines up with the logo */}
          <div className="main-content-container">{children}</div>
        </div>
      </div>

      {postContent}

      <Footer />

      <CookieConsent
        title={t('layout:cookies.title', { app: appName })}
        body={
          <p>
            {t('layout:cookies.description')} <Link href="/kakor">{t('layout:cookies.read_more')}</Link>
          </p>
        }
        cookies={[
          {
            optional: false,
            displayName: t('layout:cookies.necessary.displayName'),
            description: t('layout:cookies.necessary.description'),
            cookieName: 'necessary',
          },
          {
            optional: true,
            displayName: t('layout:cookies.func.displayName'),
            description: t('layout:cookies.func.description'),
            cookieName: 'func',
          },
          {
            optional: true,
            displayName: t('layout:cookies.stats.displayName'),
            description: t('layout:cookies.stats.description'),
            cookieName: 'stats',
          },
        ]}
        resetConsentOnInit={false}
        onConsent={() => undefined}
      />
    </div>
  );
}
