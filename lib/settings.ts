/**
 * Whether visitors can ask for a reset email: the link on the sign-in page, the
 * /forgot-password page, and "Get a new link". Off in production until the app
 * can send that email. Then make it `true`.
 */
export const forgotPasswordOpen: boolean =
  process.env.NODE_ENV === "development"
