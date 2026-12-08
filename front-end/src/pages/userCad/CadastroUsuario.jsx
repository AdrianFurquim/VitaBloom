import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    AlertCircle,
    Building2,
    Eye,
    EyeOff,
    Fingerprint,
    Globe,
    Info,
    Landmark,
    Loader2,
    Lock,
    Mail,
    MapPin,
    UserRound,
} from "lucide-react";
import Api from "../../servises";
import { Context } from "../../context";
import LogoVitaBloom from "../../assets/img/logo";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputBase =
    "w-full rounded-xl border bg-[#fffdf8] py-3 pl-11 text-sm text-[#594332] outline-none transition placeholder:text-[#b99a70] focus:ring-4";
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

const formInicial = {
    nome: "",
    email: "",
    cpf: "",
    cidade: "",
    estado: "",
    pais: "Brasil",
    cep: "",
    senha: "",
    confirmar: "",
};

function validar(f) {
    const e = {};

    if (f.nome.trim().length < 2) e.nome = "Por favor, insira seu nome.";

    if (!f.email.trim()) e.email = "Por favor, insira seu e-mail.";
    else if (!EMAIL_REGEX.test(f.email.trim())) e.email = "Insira um e-mail válido.";

    if (f.cpf.replace(/\D/g, "").length !== 11) e.cpf = "O CPF deve ter 11 dígitos.";

    if (!f.cidade.trim()) e.cidade = "Por favor, insira sua cidade.";
    if (!f.estado.trim()) e.estado = "Por favor, insira seu estado.";
    if (!f.pais.trim()) e.pais = "Por favor, insira seu país.";

    if (f.cep.replace(/\D/g, "").length !== 8) e.cep = "O CEP deve ter 8 dígitos.";

    if (!f.senha) e.senha = "Por favor, insira uma senha.";
    else if (f.senha.length < 8) e.senha = "A senha deve ter pelo menos 8 caracteres.";
    else if (f.senha.length > 72) e.senha = "A senha deve ter no máximo 72 caracteres.";

    if (!f.confirmar) e.confirmar = "Por favor, confirme a senha.";
    else if (f.confirmar !== f.senha) e.confirmar = "As senhas não são iguais.";

    return e;
}

function Input({ id, label, icone: Icone, erro, direita, className = "", ...inputProps }) {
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
            {erro && (
                <p id={`${id}-erro`} className="mt-1.5 text-xs text-red-600">
                    {erro}
                </p>
            )}
        </div>
    );
}

export default function CadastroUsuario() {
    const [form, setForm] = useState(formInicial);
    const [tocados, setTocados] = useState({});
    const [errosServidor, setErrosServidor] = useState({});
    const [erroGeral, setErroGeral] = useState("");
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [enviando, setEnviando] = useState(false);

    const navigate = useNavigate();
    const { userInfos, handleLogin } = useContext(Context);

    const erros = validar(form);

    const erroDe = (Input) => (tocados[Input] && erros[Input]) || errosServidor[Input] || "";

    useEffect(() => {
        if (userInfos) {
            navigate("/", { replace: true });
        }
    }, [userInfos, navigate]);

    function atualizar(Input, valor) {
        setForm((f) => ({ ...f, [Input]: valor }));
        setErrosServidor((s) => (s[Input] ? { ...s, [Input]: undefined } : s));
    }

    const tocar = (Input) => setTocados((t) => ({ ...t, [Input]: true }));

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
            const mensagem = data?.message || "Esses dados já possuem um cadastro.";
            if (/e-mail/i.test(mensagem)) {
                setErrosServidor({ email: mensagem });
            } else if (/cpf/i.test(mensagem)) {
                setErrosServidor({ cpf: mensagem });
            } else {
                setErroGeral(mensagem);
            }
            return;
        }

        setErroGeral("Não foi possível concluir o cadastro agora. Tente novamente em instantes.");
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErroGeral("");
        setErrosServidor({});
        setTocados(Object.fromEntries(Object.keys(formInicial).map((c) => [c, true])));

        if (Object.keys(erros).length > 0) {
            return;
        }

        setEnviando(true);

        try {
            await Api.post("/api/users", {
                username: form.nome.trim(),
                email: form.email.trim(),
                cpf: form.cpf,
                local: `${form.cidade.trim()} - ${form.estado.trim()}`,
                country: form.pais.trim(),
                cep: form.cep,
                password: form.senha,
            });
        } catch (error) {
            tratarErroServidor(error);
            setEnviando(false);
            return;
        }

        const resultado = await handleLogin(form.email.trim(), form.senha);
        if (!resultado.ok) {
            navigate("/usuario/login");
        }
    }

    if (userInfos) {
        return null;
    }

    return (
        <section className="flex min-h-[calc(100vh-200px)] items-center justify-center bg-gradient-to-b from-[#fff9ef] via-[#fdf3e1] to-[#f9ecd4] px-4 py-12">
            <div className="w-full max-w-2xl animate-fadeUp rounded-3xl border border-[#ead9bd] bg-white/90 p-8 shadow-[0_20px_50px_rgba(91,60,27,0.10)] backdrop-blur sm:p-10">

                <div className="mb-8 flex flex-col items-center text-center">
                    <LogoVitaBloom className="flex flex-col gap-2 bg-amber-100 p-2 px-10 rounded-2xl"/>

                    <h1 className="mt-6 text-2xl font-bold text-[#594332]">Crie sua conta</h1>
                    <p className="mt-1 text-sm text-[#765e47]">
                        Preencha os dados abaixo para começar a comprar.
                    </p>
                </div>

                <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#ead9bd] bg-[#fff9ef] px-4 py-3 text-sm text-[#765e47]">
                    <Info size={18} className="mt-0.5 shrink-0 text-[#c38a3c]" />
                    <span>Este é um projeto de portfólio. Use dados fictícios.</span>
                </div>

                {erroGeral && (
                    <div
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        <span>{erroGeral}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    <Input
                        id="nome"
                        label="Nome completo"
                        icone={UserRound}
                        type="text"
                        autoComplete="name"
                        placeholder="Seu nome"
                        value={form.nome}
                        onChange={(e) => atualizar("nome", e.target.value)}
                        onBlur={() => tocar("nome")}
                        erro={erroDe("nome")}
                        className="md:col-span-2"
                    />

                    <Input
                        id="email"
                        label="E-mail"
                        icone={Mail}
                        type="email"
                        autoComplete="email"
                        placeholder="seuemail@exemplo.com"
                        value={form.email}
                        onChange={(e) => atualizar("email", e.target.value)}
                        onBlur={() => tocar("email")}
                        erro={erroDe("email")}
                        className="md:col-span-2"
                    />

                    <Input
                        id="cpf"
                        label="CPF"
                        icone={Fingerprint}
                        type="text"
                        inputMode="numeric"
                        placeholder="000.000.000-00"
                        value={form.cpf}
                        onChange={(e) => atualizar("cpf", mascaraCpf(e.target.value))}
                        onBlur={() => tocar("cpf")}
                        erro={erroDe("cpf")}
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
                        placeholder="Sua cidade"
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
                        placeholder="Seu estado"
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
                        placeholder="Seu país"
                        value={form.pais}
                        onChange={(e) => atualizar("pais", e.target.value)}
                        onBlur={() => tocar("pais")}
                        erro={erroDe("pais")}
                        className="md:col-span-2"
                    />

                    <Input
                        id="senha"
                        label="Senha"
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
                        label="Confirmar senha"
                        icone={Lock}
                        type={mostrarSenha ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Repita a senha"
                        value={form.confirmar}
                        onChange={(e) => atualizar("confirmar", e.target.value)}
                        onBlur={() => tocar("confirmar")}
                        erro={erroDe("confirmar")}
                    />

                    <button
                        type="submit"
                        disabled={enviando}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c38a3c] px-4 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#a66b24] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c38a3c]/30 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 md:col-span-2"
                    >
                        {enviando ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Criando conta...
                            </>
                        ) : (
                            "Criar conta"
                        )}
                    </button>
                </form>

                <div className="mt-8 border-t border-[#eee0ca] pt-6 text-center text-sm text-[#765e47]">
                    Já tem uma conta?{" "}
                    <Link
                        to="/usuario/login"
                        className="font-bold text-[#a66b24] underline-offset-4 transition hover:text-[#c38a3c] hover:underline"
                    >
                        Entrar
                    </Link>
                </div>
            </div>
        </section>
    );
}