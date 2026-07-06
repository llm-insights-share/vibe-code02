export function redirectToLogin(returnPath: string) {
  const returnUrl = encodeURIComponent(returnPath);
  try {
    window.location.href = `/login?returnUrl=${returnUrl}`;
  } catch {
    // jsdom may not support navigation
  }
}
