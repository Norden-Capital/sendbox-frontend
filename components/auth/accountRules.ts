/** What an account's username and password must look like. The backend checks the same. */

export const usernameRule = { min: 3, max: 30, allowed: /^[a-z0-9._-]+$/i }

export const passwordRule = { min: 12, max: 128 }

export const longEnough = (password: string) =>
  password.length >= passwordRule.min
