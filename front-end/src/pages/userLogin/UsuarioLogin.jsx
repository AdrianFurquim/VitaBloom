import { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

import logo_imagem from "../../assets/img/logo_imagem.png";
import logo_escrita from "../../assets/img/logo_escrita.png";
import { Context } from "../../context";
import LogoVitaBloom from "../../assets/img/logo";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputBase =
    "w-full rounded-xl border bg-[#fffdf8] py-3 pl-11 text-sm text-[#594332] outline-none transition placeholder:text-[#b99a70] focus:ring-4";
const inputOk =
    "border-[#e8d3b2] focus:border-[#c38a3c] focus:ring-[#c38a3c]/20";
const inputErro =
    "border-red-400 focus:border-red-500 focus:ring-red-500/20";

export default function UsuarioLogin() {
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [tocados, setTocados] = useState({ email: false, senha: false });
    const [erroLogin, setErroLogin] = useState("");

    const navigate = useNavigate();
    const location = useLocation();

    const { userInfos, handleLogin, loading } = useContext(Context);

    const destino = location.state?.from?.pathname || "/";

    const erroEmail = !email.trim()
        ? "Por favor, insira seu e-mail."
        : !EMAIL_REGEX.test(email.trim())
            ? "Insira um e-mail válido."
            : "";
    const erroSenha = !senha ? "Por favor, insira sua senha." : "";

    const mostrarErroEmail = tocados.email && erroEmail;
    const mostrarErroSenha = tocados.senha && erroSenha;

    useEffect(() => {
        if (userInfos) {
            navigate(destino, { replace: true });
        }
    }, [userInfos, destino, navigate]);

    async function handleSubmit(e) {
        e.preventDefault();
        setErroLogin("");
        setTocados({ email: true, senha: true });

        if (erroEmail || erroSenha) {
            return;
        }

        const resultado = await handleLogin(email.trim(), senha);

        if (!resultado.ok) {
            setErroLogin(resultado.message);
        }
    }

    if (userInfos) {
        return null;
    }

    return (
        <section className="flex min-h-[calc(100vh-200px)] items-center justify-center bg-gradient-to-b from-[#fff9ef] via-[#fdf3e1] to-[#f9ecd4] px-4 py-12">
            <div className="w-full max-w-md animate-fadeUp rounded-3xl border border-[#ead9bd] bg-white/90 p-8 shadow-[0_20px_50px_rgba(91,60,27,0.10)] backdrop-blur sm:p-10">

                <div className="mb-8 flex flex-col items-center text-center">
                    <LogoVitaBloom className="flex flex-col gap-2 bg-amber-100 p-2 rounded-2xl"/>

                    <h1 className="mt-6 text-2xl font-bold text-[#594332]">
                        Bem-vindo(a) de volta
                    </h1>
                    <p className="mt-1 text-sm text-[#765e47]">
                        Entre na sua conta para continuar comprando.
                    </p>
                </div>

                {erroLogin && (
                    <div
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        <span>{erroLogin}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">

                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1.5 block text-sm font-semibold text-[#765e47]"
                        >
                            E-mail
                        </label>
                        <div className="relative">
                            <Mail
                                size={18}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#b99a70]"
                            />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="seuemail@exemplo.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onBlur={() => setTocados((t) => ({ ...t, email: true }))}
                                aria-invalid={Boolean(mostrarErroEmail)}
                                aria-describedby={mostrarErroEmail ? "email-erro" : undefined}
                                className={`${inputBase} pr-4 ${mostrarErroEmail ? inputErro : inputOk}`}
                            />
                        </div>
                        {mostrarErroEmail && (
                            <p id="email-erro" className="mt-1.5 text-xs text-red-600">
                                {erroEmail}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="senha"
                            className="mb-1.5 block text-sm font-semibold text-[#765e47]"
                        >
                            Senha
                        </label>
                        <div className="relative">
                            <Lock
                                size={18}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#b99a70]"
                            />
                            <input
                                id="senha"
                                name="senha"
                                type={mostrarSenha ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="Sua senha"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                onBlur={() => setTocados((t) => ({ ...t, senha: true }))}
                                aria-invalid={Boolean(mostrarErroSenha)}
                                aria-describedby={mostrarErroSenha ? "senha-erro" : undefined}
                                className={`${inputBase} pr-12 ${mostrarErroSenha ? inputErro : inputOk}`}
                            />
                            <button
                                type="button"
                                onClick={() => setMostrarSenha((v) => !v)}
                                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#b99a70] transition hover:bg-[#f8ead5] hover:text-[#a66b24]"
                            >
                                {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {mostrarErroSenha && (
                            <p id="senha-erro" className="mt-1.5 text-xs text-red-600">
                                {erroSenha}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c38a3c] px-4 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#a66b24] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c38a3c]/30 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Entrando...
                            </>
                        ) : (
                            "Entrar"
                        )}
                    </button>
                </form>

                <div className="mt-8 border-t border-[#eee0ca] pt-6 text-center text-sm text-[#765e47]">
                    Ainda não tem conta?{" "}
                    <Link
                        to="/usuario/cadastro"
                        className="font-bold text-[#a66b24] underline-offset-4 transition hover:text-[#c38a3c] hover:underline"
                    >
                        Cadastre-se
                    </Link>
                </div>
            </div>
        </section>
    );
}
