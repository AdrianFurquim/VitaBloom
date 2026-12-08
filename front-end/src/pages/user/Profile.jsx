import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    AlertCircle,
    Building2,
    CheckCircle2,
    Eye,
    EyeOff,
    Fingerprint,
    Globe,
    Landmark,
    Loader2,
    Lock,
    LogOut,
    Mail,
    MapPin,
    UserRound,
} from "lucide-react";

import Api from "../../servises";
import { Context } from "../../context";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputBase =
    "w-full rounded-xl border bg-[#fffdf8] py-3 pl-11 text-sm text-[#594332] outline-none transition placeholder:text-[#b99a70] focus:ring-4 disabled:cursor-not-allowed disabled:bg-[#f6efe2] disabled:text-[#9a8365]";
const inputOk =
    "border-[#e8d3b2] focus:border-[#c38a3c] focus:ring-[#c38a3c]/20";
const inputErro =
    "border-red-400 focus:border-red-500 focus:ring-red-500/20";

const mascaraCpf = (v) =>
    v
        .replace(/\D/g, "")
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");

const mascaraCep = (v) =>
    v
        .replace(/\D/g, "")
        .slice(0, 8)
        .replace(/(\d{5})(\d)/, "$1-$2");

function formDeUsuario(u) {
    const local = u.local || "";
    const i = local.lastIndexOf(" - ");

    return {
        nome: u.username || "",
        email: u.email || "",
        cpf: mascaraCpf(u.cpf || ""),
        cep: mascaraCep(u.cep || ""),
        cidade: i >= 0 ? local.slice(0, i) : local,
        estado: i >= 0 ? local.slice(i + 3) : "",
        pais: u.country || "",
        senha: "",
        confirmar: "",
    };
}

function validar(f) {
    const e = {};

    if (f.nome.trim().length < 2) e.nome = "Por favor, insira seu nome.";

    if (!f.email.trim()) e.email = "Por favor, insira seu e-mail.";
    else if (!EMAIL_REGEX.test(f.email.trim())) e.email = "Insira um e-mail válido.";

    if (!f.cidade.trim()) e.cidade = "Por favor, insira sua cidade.";
    if (!f.estado.trim()) e.estado = "Por favor, insira seu estado.";
    if (!f.pais.trim()) e.pais = "Por favor, insira seu país.";

    if (f.cep.replace(/\D/g, "").length !== 8) e.cep = "O CEP deve ter 8 dígitos.";

    if (f.senha || f.confirmar) {
        if (f.senha.length < 8) e.senha = "A nova senha deve ter pelo menos 8 caracteres.";
        else if (f.senha.length > 72) e.senha = "A senha deve ter no máximo 72 caracteres.";

        if (!f.confirmar) e.confirmar = "Por favor, confirme a nova senha.";
        else if (f.confirmar !== f.senha) e.confirmar = "As senhas não são iguais.";
    }

    return e;
}

function Input({ id, label, icone: Icone, erro, dica, direita, className = "", ...inputProps }) {
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-[#765e47]">
                {label}
            </label>
            <div className="relative">
                <Icone
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#b99a70]"
                />
                <input
                    id={id}
                    name={id}
                    aria-invalid={Boolean(erro)}
                    aria-describedby={erro ? `${id}-erro` : undefined}
                    className={`${inputBase} ${direita ? "pr-12" : "pr-4"} ${erro ? inputErro : inputOk}`}
                    {...inputProps}
                />
                {direita}
            </div>
            {erro ? (
                <p id={`${id}-erro`} className="mt-1.5 text-xs text-red-600">
                    {erro}
                </p>
            ) : (
                dica && <p className="mt-1.5 text-xs text-[#ae8a5b]">{dica}</p>
            )}
        </div>
    );
}

export default function Profile() {
    const { userInfos, setUserInfos, handleLogout } = useContext(Context);
    const navigate = useNavigate();

    const [form, setForm] = useState(() => (userInfos ? formDeUsuario(userInfos) : null));
    const [tocados, setTocados] = useState({});
    const [errosServidor, setErrosServidor] = useState({});
    const [erroGeral, setErroGeral] = useState("");
    const [sucesso, setSucesso] = useState(false);
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (!userInfos) {
            navigate("/usuario/login", { replace: true });
        }
    }, [userInfos, navigate]);

    useEffect(() => {
        if (!sucesso) return;
        const timer = setTimeout(() => setSucesso(false), 4000);
        return () => clearTimeout(timer);
    }, [sucesso]);

    if (!userInfos || !form) {
        return null;
    }

    const base = formDeUsuario(userInfos);
    const erros = validar(form);

    const alterado =
        ["nome", "email", "cidade", "estado", "pais", "cep"].some(
            (c) => form[c].trim() !== base[c].trim()
        ) ||
        form.senha !== "" ||
        form.confirmar !== "";

    const erroDe = (Input) => (tocados[Input] && erros[Input]) || errosServidor[Input] || "";

    const primeiroNome = (userInfos.username || "").trim().split(" ")[0];
    const inicial = primeiroNome.charAt(0).toUpperCase();

    const desde = userInfos.createdAt ? new Date(userInfos.createdAt) : null;
    const desdeTexto =
        desde && !isNaN(desde)
            ? desde.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
            : "";

    function atualizar(Input, valor) {
        setForm((f) => ({ ...f, [Input]: valor }));
        setSucesso(false);
        setErrosServidor((s) => (s[Input] ? { ...s, [Input]: undefined } : s));
    }

    const tocar = (Input) => setTocados((t) => ({ ...t, [Input]: true }));

    function descartar() {
        setForm(formDeUsuario(userInfos));
        setTocados({});
        setErrosServidor({});
        setErroGeral("");
        setSucesso(false);
    }

    function tratarErroServidor(error) {
        const status = error.response?.status;
        const data = error.response?.data;

        if (status === 400 && data && typeof data === "object") {
            const mapa = {
                username: "nome",
                email: "email",
                cpf: "cpf",
                local: "cidade",
                country: "pais",
                cep: "cep",
                password: "senha",
            };
            const novos = {};
            Object.entries(data).forEach(([Input, mensagem]) => {
                if (Input === "message") {
                    setErroGeral(mensagem);
                } else {
                    novos[mapa[Input] || Input] = mensagem;
                }
            });
            setErrosServidor(novos);
            return;
        }

        if (status === 409) {
            const mensagem = data?.message || "Esses dados já pertencem a outro cadastro.";
            if (/e-mail/i.test(mensagem)) {
                setErrosServidor({ email: mensagem });
            } else {
                setErroGeral(mensagem);
            }
            return;
        }

        if (status === 403) {
            setErroGeral("Você não tem permissão para alterar estes dados.");
            return;
        }

        setErroGeral("Não foi possível salvar agora. Tente novamente em instantes.");
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErroGeral("");
        setErrosServidor({});
        setSucesso(false);
        setTocados(Object.fromEntries(Object.keys(form).map((c) => [c, true])));

        if (Object.keys(erros).length > 0 || !alterado) {
            return;
        }

        setSalvando(true);

        try {
            const payload = {
                username: form.nome.trim(),
                email: form.email.trim(),
                cpf: userInfos.cpf,
                local: `${form.cidade.trim()} - ${form.estado.trim()}`,
                country: form.pais.trim(),
                cep: form.cep,
            };
            if (form.senha) {
                payload.password = form.senha;
            }

            const { data } = await Api.put(`/api/users/${userInfos.id}`, payload);

            setUserInfos(data);
            setForm(formDeUsuario(data));
            setTocados({});
            setSucesso(true);
        } catch (error) {
            tratarErroServidor(error);
        } finally {
            setSalvando(false);
        }
    }

    // Tela =============================================================================================================
    return (
        <section className="min-h-[calc(100vh-200px)] bg-gradient-to-b from-[#fff9ef] via-[#fdf3e1] to-[#f9ecd4] px-4 py-12">
            <div className="mx-auto w-full max-w-3xl animate-fadeUp space-y-6">

                <div className="flex flex-col items-center gap-5 rounded-3xl border border-[#ead9bd] bg-white/90 p-6 shadow-[0_20px_50px_rgba(91,60,27,0.10)] backdrop-blur sm:flex-row sm:p-8">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d2a15c] to-[#a66b24] text-3xl font-bold text-white shadow-md">
                        {inicial || <UserRound size={34} />}
                    </div>

                    <div className="min-w-0 flex-1 text-center sm:text-left">
                        <h1 className="truncate text-2xl font-bold text-[#594332]">
                            {userInfos.username}
                        </h1>
                        <p className="truncate text-sm text-[#765e47]">{userInfos.email}</p>
                        {desdeTexto && (
                            <p className="mt-1 text-xs text-[#ae8a5b]">Cliente desde {desdeTexto}</p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2 rounded-xl border border-[#e8d3b2] bg-white px-4 py-2.5 text-sm font-semibold text-[#a66b24] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c99a57] hover:bg-[#fffdf8]"
                    >
                        <LogOut size={17} />
                        Sair
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="rounded-3xl border border-[#ead9bd] bg-white/90 p-6 shadow-[0_20px_50px_rgba(91,60,27,0.10)] backdrop-blur sm:p-8"
                >
                    {sucesso && (
                        <div
                            role="status"
                            className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                        >
                            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                            <span>Dados atualizados com sucesso.</span>
                        </div>
                    )}

                    {erroGeral && (
                        <div
                            role="alert"
                            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            <AlertCircle size={18} className="mt-0.5 shrink-0" />
                            <span>{erroGeral}</span>
                        </div>
                    )}

                    <h2 className="mb-5 border-b border-[#eee0ca] pb-3 text-lg font-bold text-[#594332]">
                        Dados pessoais
                    </h2>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <Input
                            id="nome"
                            label="Nome completo"
                            icone={UserRound}
                            type="text"
                            autoComplete="name"
                            value={form.nome}
                            onChange={(e) => atualizar("nome", e.target.value)}
                            onBlur={() => tocar("nome")}
                            erro={erroDe("nome")}
                        />

                        <Input
                            id="email"
                            label="E-mail"
                            icone={Mail}
                            type="email"
                            autoComplete="email"
                            value={form.email}
                            onChange={(e) => atualizar("email", e.target.value)}
                            onBlur={() => tocar("email")}
                            erro={erroDe("email")}
                        />

                        <Input
                            id="cpf"
                            label="CPF"
                            icone={Fingerprint}
                            type="text"
                            value={form.cpf}
                            readOnly
                            disabled
                            dica="O CPF não pode ser alterado."
                        />

                        <Input
                            id="cep"
                            label="CEP"
                            icone={MapPin}
                            type="text"
                            inputMode="numeric"
                            autoComplete="postal-code"
                            placeholder="00000-000"
                            value={form.cep}
                            onChange={(e) => atualizar("cep", mascaraCep(e.target.value))}
                            onBlur={() => tocar("cep")}
                            erro={erroDe("cep")}
                        />

                        <Input
                            id="cidade"
                            label="Cidade"
                            icone={Building2}
                            type="text"
                            autoComplete="address-level2"
                            value={form.cidade}
                            onChange={(e) => atualizar("cidade", e.target.value)}
                            onBlur={() => tocar("cidade")}
                            erro={erroDe("cidade")}
                        />

                        <Input
                            id="estado"
                            label="Estado"
                            icone={Landmark}
                            type="text"
                            autoComplete="address-level1"
                            value={form.estado}
                            onChange={(e) => atualizar("estado", e.target.value)}
                            onBlur={() => tocar("estado")}
                            erro={erroDe("estado")}
                        />

                        <Input
                            id="pais"
                            label="País"
                            icone={Globe}
                            type="text"
                            autoComplete="country-name"
                            value={form.pais}
                            onChange={(e) => atualizar("pais", e.target.value)}
                            onBlur={() => tocar("pais")}
                            erro={erroDe("pais")}
                            className="md:col-span-2"
                        />
                    </div>

                    <h2 className="mb-1 mt-10 border-b border-[#eee0ca] pb-3 text-lg font-bold text-[#594332]">
                        Alterar senha
                    </h2>
                    <p className="mb-5 mt-3 text-sm text-[#765e47]">
                        Deixe em branco para manter a senha atual.
                    </p>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <Input
                            id="senha"
                            label="Nova senha"
                            icone={Lock}
                            type={mostrarSenha ? "text" : "password"}
                            autoComplete="new-password"
                            placeholder="Mínimo de 8 caracteres"
                            value={form.senha}
                            onChange={(e) => atualizar("senha", e.target.value)}
                            onBlur={() => tocar("senha")}
                            erro={erroDe("senha")}
                            direita={
                                <button
                                    type="button"
                                    onClick={() => setMostrarSenha((v) => !v)}
                                    aria-label={mostrarSenha ? "Ocultar senhas" : "Mostrar senhas"}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#b99a70] transition hover:bg-[#f8ead5] hover:text-[#a66b24]"
                                >
                                    {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            }
                        />

                        <Input
                            id="confirmar"
                            label="Confirmar nova senha"
                            icone={Lock}
                            type={mostrarSenha ? "text" : "password"}
                            autoComplete="new-password"
                            placeholder="Repita a nova senha"
                            value={form.confirmar}
                            onChange={(e) => atualizar("confirmar", e.target.value)}
                            onBlur={() => tocar("confirmar")}
                            erro={erroDe("confirmar")}
                        />
                    </div>

                    <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        {alterado && !salvando && (
                            <button
                                type="button"
                                onClick={descartar}
                                className="rounded-xl border border-[#e8d3b2] bg-white px-6 py-3 text-sm font-semibold text-[#765e47] transition hover:bg-[#fffdf8] hover:text-[#a66b24]"
                            >
                                Descartar alterações
                            </button>
                        )}

                        <button
                            type="submit"
                            disabled={salvando || !alterado}
                            className="flex items-center justify-center gap-2 rounded-xl bg-[#c38a3c] px-6 py-3 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#a66b24] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c38a3c]/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                        >
                            {salvando ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Salvando...
                                </>
                            ) : (
                                "Salvar alterações"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
}