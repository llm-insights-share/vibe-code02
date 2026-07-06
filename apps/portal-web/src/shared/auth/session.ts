const KEY = 'member_session';

export function isLoggedIn(): boolean {
  return sessionStorage.getItem(KEY) === 'M1';
}

export function login(memberId = 'M1') {
  sessionStorage.setItem(KEY, memberId);
}

export function logout() {
  sessionStorage.removeItem(KEY);
}

export function getReturnUrl(): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get('returnUrl');
}
