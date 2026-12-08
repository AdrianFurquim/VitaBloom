// Stores the JWT token in the browser and notifies the app when it expires.
// Suggested path: src/services/tokenStorage.js

const TOKEN_KEY = "vitabloom:token";

export const AUTH_EXPIRED_EVENT = "vitabloom:auth-expired";
export { TOKEN_KEY };

export function getToken() {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
}

export function setToken(token) {
    try {
        localStorage.setItem(TOKEN_KEY, token);
    } catch {
        // Storage unavailable (private mode, full): the login remains valid only until an F5 refresh.
    }
}

export function clearToken() {
    try {
        localStorage.removeItem(TOKEN_KEY);
    } catch {
    }
}

// Reads the "exp" claim from the token (in seconds) without validating the signature;
// the actual validation is performed by the server. This is used only to avoid
// using a token that has already expired.
export function isTokenExpired(token) {
    try {
        const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const { exp } = JSON.parse(atob(payload));
        return !exp || exp * 1000 <= Date.now();
    } catch {
        return true;
    }
}

// Called by the axios interceptor when the server returns a 401 response with a saved token.
export function notifyAuthExpired() {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
}
