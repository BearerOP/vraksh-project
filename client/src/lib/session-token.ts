const KEY = "access_token";
const EXPIRED = "expires=Thu, 01 Jan 1970 00:00:00 GMT";

export const readToken = () =>
  document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${KEY}=`))
    ?.slice(KEY.length + 1) ||
  localStorage.getItem(KEY) ||
  "";

// The magic-link sign-in page stores the token for the parent domain, while
// this app stores it for its own host. Two cookies with one name means the
// older one is read first, so remove the parent-domain copy whenever the
// token is replaced or cleared.
const removeParentDomainToken = () => {
  const parent = window.location.hostname.split(".").slice(-2).join(".");
  document.cookie = `${KEY}=; path=/; domain=.${parent}; ${EXPIRED}`;
};

export const storeToken = (token: string) => {
  removeParentDomainToken();
  document.cookie = `${KEY}=${token}; path=/; secure; samesite=strict`;
  localStorage.setItem(KEY, token);
};

export const clearToken = () => {
  removeParentDomainToken();
  document.cookie = `${KEY}=; path=/; ${EXPIRED}`;
  localStorage.removeItem(KEY);
};

/** Google sign-in returns the token in the address; store it and tidy up. */
export const takeTokenFromUrl = () => {
  const url = new URL(window.location.href);
  const token = url.searchParams.get(KEY);
  if (!token) return;
  storeToken(token);
  url.searchParams.delete(KEY);
  window.history.replaceState(window.history.state, "", url);
};

export const goToLogin = () => {
  window.location.href = `${import.meta.env.VITE_VRAKSH_URL}/auth/login`;
};
