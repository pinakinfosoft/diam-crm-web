// ----- React Imports ----- //
import { useEffect } from 'react'

// ----- Next Imports ----- //
import { useRouter } from 'next/router'

// ----- Spinner Import ----- //
import Spinner from 'src/@core/components/spinner'

// ----- Hook Imports ----- //
import { useAuth } from 'src/hooks/useAuth'
import { localStorageUtils } from 'src/utils/localStorageUtils'

// ----- Set Home URL based on User Roles ----- //
export const getHomeRoute = (role: string) => {
  const userRole = localStorageUtils.getUserRole()
  if (role === 'client') return '/acl'
  else {
    if (userRole) {
      return '/dashboard'
    }
  }
}

const Home = () => {
  // ----- Hooks  ----- //
  const auth = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!router.isReady) {
      return
    }
    if (auth.user && auth.user.role) {
      const homeRoute = getHomeRoute(auth.user.role)
      router.replace(homeRoute || '/dashboard')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <Spinner />
}

export default Home
