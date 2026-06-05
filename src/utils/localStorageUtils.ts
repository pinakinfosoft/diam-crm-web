import Router from 'next/router'
import { publicRoutePath } from '../AppConstants'
import authConfig from 'src/configs/auth'

export const localStorageUtils = {
  setUserInfo: (userInfo: any) => {
    localStorage.setItem(authConfig.userDetails, JSON.stringify(userInfo))
  },
  setUserRole: (userRole: any) => {
    localStorage.setItem(authConfig.userRole, JSON.stringify(userRole))
  },
  setUserAvatar: (userAvatra: any) => {
    localStorage.setItem(authConfig.userAvatra, JSON.stringify(userAvatra))
  },
  getUserAvatar: () => {
    const userAvatarStr = localStorage.getItem((authConfig.userAvatra))
    let userAvatar
    if (userAvatarStr) {
      userAvatar = JSON?.parse(userAvatarStr)
    } else {
      userAvatar = undefined
    }

    return userAvatar
  },
  removeUserAvatar: () => {
    window.localStorage.removeItem(authConfig.userAvatra)
  },
  getUserRole: () => {
    const userRoleStr = localStorage.getItem((authConfig.userRole))
    let userRole
    if (userRoleStr) {
      userRole = JSON.parse(userRoleStr)
    } else {
      userRole = undefined
    }

    return userRole
  },
  getUserInfo: () => {
    const userInfoStr = localStorage.getItem(authConfig.userDetails)
    let userInfo
    if (userInfoStr) {
      userInfo = JSON.parse(userInfoStr)
    } else {
      userInfo = undefined
    }

    return userInfo
  },
  removeUserInfo: () => {
    window.localStorage.removeItem('userData')
  },

  removeUserRole: () => {
    window.localStorage.removeItem(authConfig.userRole)
  },

  setAccessToken: (token: string, refreshToken: string) => {
    localStorage.setItem(authConfig.storageTokenKeyName, token)
    localStorage.setItem(authConfig.onTokenExpiration, refreshToken)
  },

  getAccessToken: () => {
    const token = localStorage.getItem(authConfig.storageTokenKeyName)
    if (token && token != '') {
      return token
    } else {
      return null
    }
  },
  removeAcessToken: () => {
    localStorage.removeItem(authConfig.storageTokenKeyName)
  },

  // Set Google Access Token (Boolean)
  setGoogleAccess: (value: any) => {
    localStorage.setItem(authConfig.googleAccess, value)
  },

  getGoogleAccess: () => {
    const googleAccess = localStorage.getItem(authConfig.googleAccess)
    if (googleAccess && googleAccess != '') {
      return googleAccess
    } else {
      return null
    }
  },

  removeGoogleAccess: () => {
    localStorage.removeItem(authConfig.googleAccess)
  },

  setGoogleAccessToken: (value: any) => {
    localStorage.setItem(authConfig.googleAccessToken, value)
  },

  getGoogleAccessToken: () => {
    const googleAccess = localStorage.getItem(authConfig.googleAccessToken)
    if (googleAccess && googleAccess != '') {
      return googleAccess
    } else {
      return null
    }
  },

  removeGoogleAccessToken: () => {
    localStorage.removeItem(authConfig.googleAccessToken)
  },

  setUserType: (user_type: string) => {
    localStorage.setItem('tcc:userType', JSON.stringify(user_type))
  },
  getUserType: () => {
    const userType = localStorage.getItem('tcc:userType')
    if (userType && userType != '') {
      return userType
    } else return ''
  },

  setUserListData: (userListData: any[]) => {
    localStorage.setItem('userListData', JSON.stringify(userListData))
  },
  getUserListData: () => {
    const userListDataStr = localStorage.getItem('userListData')
    if (userListDataStr) {
      try {
        return JSON.parse(userListDataStr)
      } catch (e) {
        return []
      }
    }

    return []
  },
  removeUserListData: () => {
    localStorage.removeItem('userListData')
  }
}
