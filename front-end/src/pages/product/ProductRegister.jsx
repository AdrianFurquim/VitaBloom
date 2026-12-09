import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    AlertCircle,
    Boxes,
    CheckCircle2,
    DollarSign,
    ImagePlus,
    Loader2,
    Lock,
    Package,
    Percent,
    Tag,
    X,
} from "lucide-react";

import Api from "../../servises";
import { Context } from "../../context";

const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp"];
const TAMANHO_MAXIMO = 2 * 1024 * 1024;
const VALOR_REGEX = /^\d{1,8}([.,]\d{1,2})?$/;

const CATEGORIAS_SUGERIDAS = ["Skincare", "Maquiagem", "Cabelos", "Perfumes", "Corpo e Banho", "Unhas"];

const inputBase =
    "w-full rounded-xl border bg-[#fffdf8] py-3 text-sm text-[#594332] outline-none transition placeholder:text-[#b99a70] focus:ring-4";
const inputOk =
    "border-[#e8d3b2] focus:border-[#c38a3c] focus:ring-[#c38a3c]/20";
const inputErro =
    "border-red-400 focus:border-red-500 focus:ring-red-500/20";

const formInicial = {
    nome: "",
    descricao: "",
    valor: "",
    categoria: "",
    estoque: "0",
    emOferta: false,
    valorOferta: "",
};

const paraNumero = (v) => Number(String(v).replace(",", "."));

function validar(f) {
    const e = {};

    if (f.nome.trim().length < 2) e.nome = "O nome deve ter pelo menos 2 caracteres.";
    else if (f.nome.trim().length > 150) e.nome = "O nome deve ter no máximo 150 caracteres.";

    if (f.descricao.length > 2000) e.descricao = "A descrição deve ter no máximo 2000 caracteres.";

    if (!VALOR_REGEX.test(f.valor.trim())) e.valor = "Informe um valor válido, ex.: 49,90.";
    else if (paraNumero(f.valor) <= 0) e.valor = "O valor deve ser maior que zero.";

    if (f.categoria.length > 60) e.categoria = "A categoria deve ter no máximo 60 caracteres.";

    if (!/^\d+$/.test(f.estoque.trim())) e.estoque = "Informe um número inteiro (0 ou mais).";

    if (f.emOferta) {
        if (!VALOR_REGEX.test(f.valorOferta.trim())) {
            e.valorOferta = "Informe o valor da oferta, ex.: 39,90.";
        } else if (paraNumero(f.valorOferta) <= 0) {
            e.valorOferta = "O valor da oferta deve ser maior que zero.";
        } else if (!e.valor && paraNumero(f.valorOferta) >= paraNumero(f.valor)) {
            e.valorOferta = "O valor da oferta deve ser menor que o valor normal.";
        }
    }

    return e;
}

function Campo({ id, label, icone: Icone, erro, dica, direita, className = "", ...inputProps }) {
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
                    className={`${inputBase} pl-11 ${direita ? "pr-12" : "pr-4"} ${erro ? inputErro : inputOk}`}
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

export default function ProductRegister() {
    const [form, setForm] = useState(formInicial);
    const { userInfos } = useContext(Context);

    const [imagem, setImagem] = useState(null);
    const [preview, setPreview] = useState("");
    const [erroImagem, setErroImagem] = useState("");
    const inputImagemRef = useRef(null);

    const [tocados, setTocados] = useState({});
    const [errosServidor, setErrosServidor] = useState({});
    const [erroGeral, setErroGeral] = useState("");
    const [sucesso, setSucesso] = useState(null);
    const [enviando, setEnviando] = useState(false);

    const erros = validar(form);

    const erroDe = (campo) => (tocados[campo] && erros[campo]) || errosServidor[campo] || "";

    useEffect(() => {
        if (!imagem) {
            setPreview("");
            return;
        }
        const url = URL.createObjectURL(imagem);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [imagem]);

    function atualizar(campo, valor) {
        setForm((f) => ({ ...f, [campo]: valor }));
        setSucesso(null);
        setErrosServidor((s) => (s[campo] ? { ...s, [campo]: undefined } : s));
    }

    const tocar = (campo) => setTocados((t) => ({ ...t, [campo]: true }));

    function limparImagem() {
        setImagem(null);
        setErroImagem("");
        if (inputImagemRef.current) {
            inputImagemRef.current.value = "";
        }
    }

    function escolherImagem(e) {
        const arquivo = e.target.files?.[0];
        if (!arquivo) {
            return;
        }

        if (!TIPOS_IMAGEM.includes(arquivo.type)) {
            limparImagem();
            setErroImagem("Formato inválido. Use JPEG, PNG ou WebP.");
            return;
        }
        if (arquivo.size > TAMANHO_MAXIMO) {
            limparImagem();
            setErroImagem("A imagem deve ter no máximo 2 MB.");
            return;
        }

        setErroImagem("");
        setErrosServidor((s) => ({ ...s, imagem: undefined }));
        setSucesso(null);
        setImagem(arquivo);
    }

    function tratarErroServidor(error) {
        const status = error.response?.status;
        const data = error.response?.data;

        if (status === 403) {
            setErroGeral("Sua conta não tem permissão de administrador. Se acabou de ser promovido, saia e entre de novo.");
            return;
        }
        if (status === 413) {
            setErroGeral("A imagem é grande demais para o servidor. Use um arquivo menor.");
            return;
        }

        if (status === 400 && data && typeof data === "object") {
            const mapa = {
                product_name: "nome",
                description: "descricao",
                value: "valor",
                category: "categoria",
                stock: "estoque",
                offer_value: "valorOferta",
                image: "imagem",
            };
            const novos = {};
            Object.entries(data).forEach(([campo, mensagem]) => {
                if (campo === "message") {
                    setErroGeral(mensagem);
                } else {
                    novos[mapa[campo] || campo] = mensagem;
                }
            });
            setErrosServidor(novos);
            return;
        }

        setErroGeral("Não foi possível cadastrar o produto agora. Tente novamente em instantes.");
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErroGeral("");
        setErrosServidor({});
        setSucesso(null);
        setTocados(Object.fromEntries(Object.keys(formInicial).map((c) => [c, true])));

        if (Object.keys(erros).length > 0 || erroImagem) {
            return;
        }

        const dados = new FormData();
        dados.append("product_name", form.nome.trim());
        if (form.descricao.trim()) dados.append("description", form.descricao.trim());
        dados.append("value", paraNumero(form.valor).toFixed(2));
        if (form.categoria.trim()) dados.append("category", form.categoria.trim());
        dados.append("stock", String(parseInt(form.estoque, 10)));
        dados.append("on_offer", String(form.emOferta));
        if (form.emOferta) dados.append("offer_value", paraNumero(form.valorOferta).toFixed(2));
        if (imagem) dados.append("image", imagem);

        setEnviando(true);

        try {
            const { data } = await Api.post("/api/products", dados);

            setSucesso({ nome: data.product_name, id: data.id });
            setForm(formInicial);
            setTocados({});
            limparImagem();
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (error) {
            tratarErroServidor(error);
        } finally {
            setEnviando(false);
        }
    }

    if (!userInfos || userInfos.role !== "ADMIN") {
        return (
            <section className="flex min-h-[calc(100vh-200px)] items-center justify-center bg-gradient-to-b from-[#fff9ef] via-[#fdf3e1] to-[#f9ecd4] px-4 py-12">
                <div className="w-full max-w-md animate-fadeUp rounded-3xl border border-[#ead9bd] bg-white/90 p-8 text-center shadow-[0_20px_50px_rgba(91,60,27,0.10)] backdrop-blur">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f8ead5] text-[#a66b24]">
                        <Lock size={26} />
                    </div>
                    <h1 className="mt-4 text-2xl font-bold text-[#594332]">Acesso restrito</h1>
                    <p className="mt-2 text-sm text-[#765e47]">
                        {userInfos
                            ? "Sua conta não tem permissão de administrador. Se acabou de ser promovido, saia e entre de novo."
                            : "Entre com uma conta de administrador para cadastrar produtos."}
                    </p>
                    {!userInfos && (
                        <Link
                            to="/usuario/login"
                            className="mt-6 inline-block rounded-xl bg-[#c38a3c] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#a66b24]"
                        >
                            Entrar
                        </Link>
                    )}
                </div>
            </section>
        );
    }

    return (
        <section className="min-h-[calc(100vh-200px)] bg-gradient-to-b from-[#fff9ef] via-[#fdf3e1] to-[#f9ecd4] px-4 py-12">
            <div className="mx-auto w-full max-w-3xl animate-fadeUp rounded-3xl border border-[#ead9bd] bg-white/90 p-8 shadow-[0_20px_50px_rgba(91,60,27,0.10)] backdrop-blur sm:p-10">

                <div className="mb-8 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f8ead5] text-[#a66b24]">
                        <Package size={28} />
                    </div>
                    <h1 className="mt-4 text-2xl font-bold text-[#594332]">Cadastrar produto</h1>
                    <p className="mt-1 text-sm text-[#765e47]">
                        Área restrita a administradores.
                    </p>
                </div>

                {sucesso && (
                    <div
                        role="status"
                        className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                    >
                        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                        <span>
                            Produto <strong>{sucesso.nome}</strong> cadastrado com sucesso (código {sucesso.id}).
                            Você já pode cadastrar o próximo.
                        </span>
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

                <form onSubmit={handleSubmit} noValidate className="space-y-10">

                    <div>
                        <h2 className="mb-5 border-b border-[#eee0ca] pb-3 text-lg font-bold text-[#594332]">
                            Informações do produto
                        </h2>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <Campo
                                id="nome"
                                label="Nome do produto"
                                icone={Package}
                                type="text"
                                placeholder="Ex.: Sérum facial de vitamina C"
                                value={form.nome}
                                onChange={(e) => atualizar("nome", e.target.value)}
                                onBlur={() => tocar("nome")}
                                erro={erroDe("nome")}
                                className="md:col-span-2"
                            />

                            <Campo
                                id="categoria"
                                label="Categoria (opcional)"
                                icone={Tag}
                                type="text"
                                list="categorias-sugeridas"
                                placeholder="Escolha ou digite"
                                value={form.categoria}
                                onChange={(e) => atualizar("categoria", e.target.value)}
                                onBlur={() => tocar("categoria")}
                                erro={erroDe("categoria")}
                                className="md:col-span-2"
                            />
                            <datalist id="categorias-sugeridas">
                                {CATEGORIAS_SUGERIDAS.map((c) => (
                                    <option key={c} value={c} />
                                ))}
                            </datalist>

                            <div className="md:col-span-2">
                                <label
                                    htmlFor="descricao"
                                    className="mb-1.5 block text-sm font-semibold text-[#765e47]"
                                >
                                    Descrição (opcional)
                                </label>
                                <textarea
                                    id="descricao"
                                    name="descricao"
                                    rows={4}
                                    placeholder="Conte o que o produto faz, como usar, ingredientes..."
                                    value={form.descricao}
                                    onChange={(e) => atualizar("descricao", e.target.value)}
                                    onBlur={() => tocar("descricao")}
                                    aria-invalid={Boolean(erroDe("descricao"))}
                                    className={`${inputBase} resize-y px-4 ${erroDe("descricao") ? inputErro : inputOk}`}
                                />
                                <div className="mt-1.5 flex justify-between text-xs">
                                    <span className="text-red-600">{erroDe("descricao")}</span>
                                    <span className={form.descricao.length > 2000 ? "text-red-600" : "text-[#ae8a5b]"}>
                                        {form.descricao.length}/2000
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h2 className="mb-5 border-b border-[#eee0ca] pb-3 text-lg font-bold text-[#594332]">
                            Preço e estoque
                        </h2>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <Campo
                                id="valor"
                                label="Valor (R$)"
                                icone={DollarSign}
                                type="text"
                                inputMode="decimal"
                                placeholder="49,90"
                                value={form.valor}
                                onChange={(e) => atualizar("valor", e.target.value)}
                                onBlur={() => tocar("valor")}
                                erro={erroDe("valor")}
                            />

                            <Campo
                                id="estoque"
                                label="Estoque (unidades)"
                                icone={Boxes}
                                type="text"
                                inputMode="numeric"
                                value={form.estoque}
                                onChange={(e) => atualizar("estoque", e.target.value.replace(/\D/g, ""))}
                                onBlur={() => tocar("estoque")}
                                erro={erroDe("estoque")}
                            />

                            <div className="md:col-span-2">
                                <label className="flex w-fit cursor-pointer items-center gap-3">
                                    <input
                                        type="checkbox"
                                        checked={form.emOferta}
                                        onChange={(e) => atualizar("emOferta", e.target.checked)}
                                        className="peer sr-only"
                                    />
                                    <span className="relative h-6 w-11 rounded-full bg-[#e8d3b2] transition peer-checked:bg-[#c38a3c] peer-focus-visible:ring-4 peer-focus-visible:ring-[#c38a3c]/30 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
                                    <span className="text-sm font-semibold text-[#765e47]">
                                        Produto em oferta
                                    </span>
                                </label>
                            </div>

                            {form.emOferta && (
                                <Campo
                                    id="valorOferta"
                                    label="Valor da oferta (R$)"
                                    icone={Percent}
                                    type="text"
                                    inputMode="decimal"
                                    placeholder="39,90"
                                    value={form.valorOferta}
                                    onChange={(e) => atualizar("valorOferta", e.target.value)}
                                    onBlur={() => tocar("valorOferta")}
                                    erro={erroDe("valorOferta")}
                                    dica="Precisa ser menor que o valor normal."
                                    className="md:col-span-2"
                                />
                            )}
                        </div>
                    </div>

                    <div>
                        <h2 className="mb-5 border-b border-[#eee0ca] pb-3 text-lg font-bold text-[#594332]">
                            Imagem (opcional)
                        </h2>

                        <input
                            ref={inputImagemRef}
                            id="imagem"
                            type="file"
                            accept={TIPOS_IMAGEM.join(",")}
                            onChange={escolherImagem}
                            className="sr-only"
                        />

                        {preview ? (
                            <div className="relative rounded-2xl border border-[#e8d3b2] bg-[#fffdf8] p-3">
                                <img
                                    src={preview}
                                    alt="Prévia da imagem do produto"
                                    className="mx-auto h-56 w-full rounded-xl object-contain"
                                />
                                <button
                                    type="button"
                                    onClick={limparImagem}
                                    aria-label="Remover imagem"
                                    className="absolute right-4 top-4 rounded-full bg-white p-1.5 text-[#a66b24] shadow-md transition hover:bg-[#f8ead5]"
                                >
                                    <X size={16} />
                                </button>
                                <p className="mt-2 truncate text-center text-xs text-[#ae8a5b]">
                                    {imagem?.name}
                                </p>
                            </div>
                        ) : (
                            <label
                                htmlFor="imagem"
                                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#e0c89f] bg-[#fffdf8] px-6 py-10 text-center transition hover:border-[#c38a3c] hover:bg-[#fff9ef]"
                            >
                                <ImagePlus size={30} className="text-[#c38a3c]" />
                                <span className="text-sm font-semibold text-[#765e47]">
                                    Clique para escolher uma imagem
                                </span>
                                <span className="text-xs text-[#ae8a5b]">JPEG, PNG ou WebP, até 2 MB</span>
                            </label>
                        )}

                        {(erroImagem || errosServidor.imagem) && (
                            <p className="mt-2 text-xs text-red-600">{erroImagem || errosServidor.imagem}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={enviando}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c38a3c] px-4 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#a66b24] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c38a3c]/30 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                    >
                        {enviando ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Cadastrando...
                            </>
                        ) : (
                            "Cadastrar produto"
                        )}
                    </button>
                </form>
            </div>
        </section>
    );
}