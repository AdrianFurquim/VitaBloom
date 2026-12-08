import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";

import {
    Home,
    ShoppingBag,
    ShoppingCart,
    UserRound,
    ChevronRight,
    LogOut,
} from "lucide-react";

import LogoVitaBloom from "../../assets/img/logo.jsx";
import { Context } from "../../context";

const navLinks = [
    { label: "Início", to: "/", icon: Home },
    { label: "Produtos", to: "/catalogo", icon: ShoppingBag },
    { label: "Carrinho", to: "/carrinho", icon: ShoppingCart },
];

export default function Navbar() {
    const { userInfos, handleLogout } = useContext(Context);

    const logado = Boolean(userInfos);
    const primeiroNome = userInfos?.username?.trim().split(" ")[0] || "";
    const inicial = primeiroNome.charAt(0).toUpperCase();

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-[#ead9bd] bg-[#fff9ef]/95 shadow-[0_4px_20px_rgba(91,60,27,0.06)] backdrop-blur-xl">

            <div className="mx-auto flex min-h-[100px] max-w-[1600px] items-center justify-between gap-8 px-8 py-4 lg:px-12 max-md:flex-col max-md:gap-4 max-md:px-5">

                <Link
                    to="/"
                    aria-label="Vita Bloom - Página inicial"
                    className="group shrink-0 transition-transform duration-300 hover:scale-[1.02]"
                >
                    <LogoVitaBloom />
                </Link>

                <div className="flex items-center justify-center max-md:w-full">
                    <ul className="flex items-center gap-2 rounded-2xl border border-[#eee0ca] bg-[#f9f0e2]/70 p-1.5 sm:gap-3">

                        {navLinks.map((item) => {
                            const Icon = item.icon;

                            return (
                                <li key={item.to}>
                                    <NavLink
                                        to={item.to}
                                        end={item.to === "/"}
                                        className={({ isActive }) =>
                                            `group relative flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-300 sm:px-5 ${
                                                isActive
                                                    ? "bg-white text-[#a66b24] shadow-[0_2px_8px_rgba(100,65,25,0.09)]"
                                                    : "text-[#765e47] hover:bg-white/70 hover:text-[#a66b24]"
                                            }`
                                        }
                                    >
                                        {({ isActive }) => (
                                            <>
                                                <Icon
                                                    size={17}
                                                    strokeWidth={isActive ? 2.3 : 1.8}
                                                    className="transition-transform duration-300 group-hover:-translate-y-0.5"
                                                />

                                                <span>{item.label}</span>

                                                {isActive && (
                                                    <span className="absolute bottom-0 left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-[#c38a3c]" />
                                                )}
                                            </>
                                        )}
                                    </NavLink>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-2 max-md:w-full max-md:justify-center">

                    <Link
                        to={logado ? "/usuario/perfil" : "/usuario/login"}
                        className={`group flex items-center gap-3 rounded-2xl border px-4 py-2.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_5px_15px_rgba(125,83,32,0.12)] ${
                            logado
                                ? "border-[#cfdcbc] bg-[#f7fbf1] hover:border-[#93b673]"
                                : "border-[#e8d3b2] bg-white/80 hover:border-[#c99a57] hover:bg-[#fffdf8]"
                        }`}
                    >
                        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8ead5] text-[#a66b24] transition-colors duration-300 group-hover:bg-[#f1dfc2]">
                            {logado && inicial ? (
                                <span className="text-base font-bold">{inicial}</span>
                            ) : (
                                <UserRound size={21} strokeWidth={1.8} />
                            )}

                            {logado && (
                                <span
                                    aria-hidden="true"
                                    className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"
                                />
                            )}
                        </div>

                        <div className="flex flex-col items-start">
                            <span className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#ae8a5b]">
                                {logado ? "Bem-vindo(a)" : "Minha conta"}
                            </span>

                            <span className="max-w-[125px] truncate text-sm font-bold text-[#594332]">
                                {logado ? primeiroNome : "Entrar"}
                            </span>
                        </div>

                        <ChevronRight
                            size={16}
                            className="ml-1 text-[#b99a70] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#a66b24]"
                        />
                    </Link>

                    {logado && (
                        <button
                            type="button"
                            onClick={handleLogout}
                            aria-label="Sair da conta"
                            title="Sair"
                            className="flex h-[60px] w-11 items-center justify-center rounded-2xl border border-[#e8d3b2] bg-white/80 text-[#a66b24] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c99a57] hover:bg-[#fffdf8] hover:shadow-[0_5px_15px_rgba(125,83,32,0.12)]"
                        >
                            <LogOut size={18} />
                        </button>
                    )}
                </div>
            </div>

            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#d2a15c]/60 to-transparent" />
        </nav>
    );
}