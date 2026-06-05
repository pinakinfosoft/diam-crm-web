// ** React Imports
import { ReactNode, useEffect, useRef, useState } from 'react'
import { Provider } from 'react-redux'

// ** Next Imports
import Head from 'next/head'
import { Router } from 'next/router'
import type { NextPage } from 'next'
import type { AppProps } from 'next/app'

// ** Loader Import
import NProgress from 'nprogress'

// ** Emotion Imports
import { CacheProvider } from '@emotion/react'
import type { EmotionCache } from '@emotion/cache'

// ** Config Imports

import { defaultACLObj } from 'src/configs/acl'
import themeConfig from 'src/configs/themeConfig'

// ** Fake-DB Import
//import 'src/@fake-db'

// ** Third Party Import
import { Toaster } from 'react-hot-toast'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// ** Component Imports
import UserLayout from 'src/layouts/UserLayout'
import AclGuard from 'src/@core/components/auth/AclGuard'
import ThemeComponent from 'src/@core/theme/ThemeComponent'
import AuthGuard from 'src/@core/components/auth/AuthGuard'
import GuestGuard from 'src/@core/components/auth/GuestGuard'
import WindowWrapper from 'src/@core/components/window-wrapper'

// ** Spinner Import
import Spinner from 'src/@core/components/spinner'

// ** Contexts
import { AuthProvider } from 'src/context/AuthContext'
import { SettingsConsumer, SettingsProvider } from 'src/@core/context/settingsContext'

// ** Styled Components
import ReactHotToast from 'src/@core/styles/libs/react-hot-toast'

// ** Utils Imports
import { createEmotionCache } from 'src/@core/utils/create-emotion-cache'

// ** Prismjs Styles
import 'prismjs'
import 'prismjs/themes/prism-tomorrow.css'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-tsx'

// ** React Perfect Scrollbar Style
import 'react-perfect-scrollbar/dist/css/styles.css'

import 'src/iconify-bundle/icons-bundle-react'

// ** Global css styles
import '../../styles/globals.css'
import ProjectDataContext, { TimeZone } from 'src/context/TimezoneContext'
import TimeZoneDataContext from 'src/context/TimezoneContext'

import { PersistGate } from 'redux-persist/integration/react'
import { persistStore } from 'redux-persist'
import store from 'src/store'

// ** Extend App Props with Emotion
type ExtendedAppProps = AppProps & {
  Component: NextPage
  emotionCache: EmotionCache
}

type GuardProps = {
  authGuard: boolean
  guestGuard: boolean
  children: ReactNode
}

const clientSideEmotionCache = createEmotionCache()

// ** Pace Loader
if (themeConfig.routingLoader) {
  Router.events.on('routeChangeStart', () => {
    NProgress.start()
  })
  Router.events.on('routeChangeError', () => {
    NProgress.done()
  })
  Router.events.on('routeChangeComplete', () => {
    NProgress.done()
  })
}

const Guard = ({ children, authGuard, guestGuard }: GuardProps) => {
  if (guestGuard) {
    return <GuestGuard fallback={<Spinner />}>{children}</GuestGuard>
  } else if (!guestGuard && !authGuard) {
    return <>{children}</>
  } else {
    return <AuthGuard fallback={<Spinner />}>{children}</AuthGuard>
  }
}

// ** Configure JSS & ClassName
const App = (props: ExtendedAppProps) => {
  const { Component, emotionCache = clientSideEmotionCache, pageProps } = props

  const persistor = useRef(persistStore(store))

  // Variables
  const contentHeightFixed = Component.contentHeightFixed ?? false
  const getLayout =
    Component.getLayout ?? (page => <UserLayout contentHeightFixed={contentHeightFixed}>{page}</UserLayout>)

  const [queryClient] = useState(() => new QueryClient());

  const setConfig = Component.setConfig ?? undefined

  const authGuard = Component.authGuard ?? true

  const guestGuard = Component.guestGuard ?? false

  const aclAbilities = Component.acl ?? defaultACLObj

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(false)
  }, [])

  const appLoader = (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div className='shimmer'>
        <img src='/images/OML/Login_logo.jpg' alt='Logo' />
      </div>
    </div>
  )

  return (


    <QueryClientProvider client={queryClient}>

      <CacheProvider value={emotionCache}>
        <Provider store={store}>
          {loading ? (
            appLoader
          ) : (
            <PersistGate loading={appLoader} persistor={persistor.current}>
              <Head>
                <title>{`${themeConfig.templateName} - Backend Panel`}</title>
                <meta
                  name='description'
                  content={`${themeConfig.templateName} – Best Jewellery Ecommerce portal By TCC Technologies.`}
                />
                <meta name='keywords' content='Best Jewellery Ecommerce portal By TCC Technologies.' />
                <meta name='viewport' content='initial-scale=1, width=device-width' />
              </Head>
              <AuthProvider>
                <TimeZoneDataContext>
                  <SettingsProvider {...(setConfig ? { pageSettings: setConfig() } : {})}>
                    <SettingsConsumer>
                      {({ settings }) => {
                        return (
                          <ThemeComponent settings={settings}>
                            <WindowWrapper>
                              <Guard authGuard={authGuard} guestGuard={guestGuard}>
                                <AclGuard aclAbilities={aclAbilities} guestGuard={guestGuard}>
                                  {getLayout(<Component {...pageProps} />)}
                                </AclGuard>
                              </Guard>
                            </WindowWrapper>
                            <ReactHotToast>
                              <Toaster position={settings.toastPosition} toastOptions={{ className: 'react-hot-toast' }} />
                            </ReactHotToast>
                          </ThemeComponent>
                        )
                      }}
                    </SettingsConsumer>
                  </SettingsProvider>
                </TimeZoneDataContext>
              </AuthProvider>
            </PersistGate>
          )}
        </Provider>
      </CacheProvider>
    </QueryClientProvider>
  )
}

export default App