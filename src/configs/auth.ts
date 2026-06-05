export default {
  meEndpoint: '/auth/me',
  loginEndpoint: '/jwt/login',
  registerEndpoint: '/jwt/register',
  storageTokenKeyName: 'accessToken',
  onTokenExpiration: 'refreshToken', // logout | refreshToken,
  userDetails : 'userDetails',
  userRole : 'userRole',
  userAvatra: 'USER_AVATAR',
  googleAccess: 'GOOGLE_ACCESS',
  googleAccessToken: 'GOOGLE_ACCESS_TOKEN'
}
