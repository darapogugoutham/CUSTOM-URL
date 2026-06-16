export const getAuthHeader = () => {
  const token = localStorage.getItem('access_token')
  if (token) {
    return {
      Authorization: `Bearer ${token}`,
    }
  }
  return {}
}

export const setAuthTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem('access_token', accessToken)
  localStorage.setItem('refresh_token', refreshToken)
}

export const clearAuthTokens = () => {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('access_token')
}

export const getAccessToken = (): string | null => {
  return localStorage.getItem('access_token')
}

export const getRefreshToken = (): string | null => {
  return localStorage.getItem('refresh_token')
}
