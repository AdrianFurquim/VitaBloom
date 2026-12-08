import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Api from "../../servises";
import {
    AUTH_EXPIRED_EVENT,
    TOKEN_KEY,
    clearToken,
    getToken,
    isTokenExpired,
    setToken,
} from "../../servises/tokenStorage";

const USER_KEY = "vitabloom:userInfos";

function loadStoredUser() {
    try {
        const token = getToken();
        if (!token || isTokenExpired(token)) {
            clearToken();
            localStorage.removeItem(USER_KEY);
            return null;
        }

        const parsed = JSON.parse(localStorage.getItem(USER_KEY));
        return parsed && parsed.id ? parsed : null;
    } catch {
        return null;
    }
}

export default function useAuth() {
    const [userInfos, setUserInfosState] = useState(loadStoredUser);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    function setUserInfos(data) {
        setUserInfosState(data);
        try {
            if (data) {
                localStorage.setItem(USER_KEY, JSON.stringify(data));
            } else {
                localStorage.removeItem(USER_KEY);
            }
        } catch {
        }
    }

    useEffect(() => {
        function onStorage(e) {
            if (e.key === USER_KEY || e.key === TOKEN_KEY || e.key === null) {
                setUserInfosState(loadStoredUser());
            }
        }
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    useEffect(() => {
        function onExpired() {
            setUserInfos(null);
            navigate("/usuario/login", { state: { expired: true } });
        }
        window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
        return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
    }, [navigate]);

    async function handleLogin(email, password) {
        setLoading(true);
        try {
            const { data } = await Api.post("/api/users/login", { email, password });
            setToken(data.token);
            setUserInfos(data.user);
            return { ok: true };
        } catch (error) {
            if (error.response?.status === 401) {
                return {
                    ok: false,
                    message: error.response.data?.message || "E-mail ou senha inválidos.",
                };
            }
            return {
                ok: false,
                message: "Não foi possível entrar agora. Verifique sua conexão e tente novamente.",
            };
        } finally {
            setLoading(false);
        }
    }

    function handleLogout() {
        clearToken();
        setUserInfos(null);
        navigate("/usuario/login");
    }

    return {
        userInfos,
        setUserInfos,
        loading,
        setLoading,
        handleLogin,
        handleLogout,
    };
}
