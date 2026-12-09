import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AlertCircle, Info, Loader2, Minus, Plus, ShoppingCart, Tag, Trash2, X } from "lucide-react";

import Api from "../../servises";
import { Context } from "../../context";

const baseUrl = (Api.defaults.baseURL || "").replace(/\/$/, "");

const QUANTIDADE_MAXIMA = 99;
const VALOR_MINIMO_CUPOM = 400;

const CUPONS = {
    CUBONLI: { tipo: "fixo", valor: 200 },
    "10%OFF": { tipo: "percentual", valor: 10 },
    VITABLOOM: { tipo: "fixo", valor: 150 },
    PRIMEIRACOMPRA: { tipo: "fixo", valor: 100 },
};

const formatarPreco = (valor) =>
    Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

const formatarCentavos = (centavos) => formatarPreco(centavos / 100);

function ItemCarrinho({ item, ocupado, mensagem, onAlterar, onRemover }) {
    const [imagemQuebrada, setImagemQuebrada] = useState(false);
    const imagem = item.image_url ? `${baseUrl}${item.image_url}` : null;

    const diminuir = () => {
        if (item.quantity <= 1) {
            onRemover(item);
        } else {
            onAlterar(item, item.quantity - 1);
        }
    };

    return (
        <li
            className={`rounded-2xl border border-[#eee5d8] bg-white p-4 shadow-sm transition-opacity duration-300 sm:p-5 ${
                ocupado ? "opacity-60" : ""
            }`}
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#faf7f1] sm:h-24 sm:w-24">
                    {imagem && !imagemQuebrada ? (
                        <img
                            src={imagem}
                            alt={item.product_name}
                            loading="lazy"
                            onError={() => setImagemQuebrada(true)}
                            className="h-full w-full object-contain p-2"
                        />
                    ) : (
                        <span className="text-4xl text-[#d9bd92]">✿</span>
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <h2 className="text-base font-semibold leading-snug text-[#49382d] sm:text-lg">
                        {item.product_name}
                    </h2>
                    <p className="mt-1 text-sm text-[#958576]">
                        {formatarPreco(item.unit_value)} cada
                    </p>

                    <button
                        type="button"
                        onClick={() => onRemover(item)}
                        disabled={ocupado}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#b95b45] transition hover:text-[#8f3f2d] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Trash2 size={14} />
                        Remover
                    </button>
                </div>

                <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end sm:gap-3">
                    <div className="flex items-center rounded-xl border border-[#e8d3b2] bg-[#fffdf8]">
                        <button
                            type="button"
                            onClick={diminuir}
                            disabled={ocupado}
                            aria-label={item.quantity <= 1 ? "Remover item" : "Diminuir quantidade"}
                            className="flex h-10 w-10 items-center justify-center rounded-l-xl text-[#a66b24] transition hover:bg-[#f8ead5] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {item.quantity <= 1 ? <Trash2 size={16} /> : <Minus size={16} />}
                        </button>

                        <span className="flex h-10 min-w-[2.5rem] items-center justify-center text-sm font-bold text-[#594332]">
                            {ocupado ? <Loader2 size={16} className="animate-spin text-[#c38a3c]" /> : item.quantity}
                        </span>

                        <button
                            type="button"
                            onClick={() => onAlterar(item, item.quantity + 1)}
                            disabled={ocupado || item.quantity >= QUANTIDADE_MAXIMA}
                            aria-label="Aumentar quantidade"
                            className="flex h-10 w-10 items-center justify-center rounded-r-xl text-[#a66b24] transition hover:bg-[#f8ead5] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Plus size={16} />
                        </button>
                    </div>

                    <span className="text-lg font-bold text-[#b98745]">
                        {formatarPreco(item.subtotal)}
                    </span>
                </div>
            </div>

            {mensagem && (
                <p role="alert" className="mt-3 flex items-start gap-2 text-xs text-red-600">
                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                    {mensagem}
                </p>
            )}
        </li>
    );
}

function CarrinhoCarregando() {
    return (
        <div className="grid animate-pulse grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-36 rounded-2xl border border-[#eee5d8] bg-[#f6efe3]" />
                ))}
            </div>
            <div className="h-80 rounded-2xl border border-[#eee5d8] bg-[#f6efe3]" />
        </div>
    );
}

function Aviso({ icone: Icone, titulo, texto, children }) {
    return (
        <div className="mx-auto flex min-h-[320px] max-w-lg flex-col items-center justify-center rounded-3xl border border-dashed border-[#e6d5bc] bg-[#fffaf3] px-6 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f8ead5] text-[#a66b24]">
                <Icone size={26} />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-[#574638]">{titulo}</h2>
            <p className="mt-2 text-sm text-[#958576]">{texto}</p>
            {children}
        </div>
    );
}

const botaoPrimario =
    "mt-6 inline-block rounded-xl bg-[#c38a3c] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#a66b24]";

export default function Carrinho() {
    const { itensCart, setItensCart, setTotalItensCart, userInfos } = useContext(Context);
    const location = useLocation();
    const userId = userInfos?.id;

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(false);
    const [pendente, setPendente] = useState(null);
    const [mensagens, setMensagens] = useState({});
    const [confirmandoLimpar, setConfirmandoLimpar] = useState(false);
    const [limpando, setLimpando] = useState(false);
    const [campoCupom, setCampoCupom] = useState("");
    const [cupomAplicado, setCupomAplicado] = useState("");
    const [erroCupom, setErroCupom] = useState("");
    const [avisoCompra, setAvisoCompra] = useState(false);

    const itens = Array.isArray(itensCart) ? itensCart : [];

    const aplicarCarrinho = useCallback(
        (dados) => {
            setItensCart(dados.items);
            setTotalItensCart(dados.total_items);
        },
        [setItensCart, setTotalItensCart]
    );

    const carregar = useCallback(async () => {
        if (!userId) {
            setCarregando(false);
            return;
        }

        setCarregando(true);
        setErro(false);

        try {
            const { data } = await Api.get(`/api/carts/${userId}`);
            aplicarCarrinho(data);
        } catch {
            setErro(true);
        } finally {
            setCarregando(false);
        }
    }, [userId, aplicarCarrinho]);

    useEffect(() => {
        carregar();
    }, [carregar]);

    const executar = async (productId, requisicao) => {
        setPendente(productId);
        setMensagens((m) => ({ ...m, [productId]: "" }));

        try {
            const { data } = await requisicao();
            aplicarCarrinho(data);
        } catch (error) {
            setMensagens((m) => ({
                ...m,
                [productId]:
                    error.response?.data?.message ||
                    error.response?.data?.quantity ||
                    "Não foi possível atualizar este item.",
            }));
        } finally {
            setPendente(null);
        }
    };

    const alterarQuantidade = (item, quantidade) =>
        executar(item.product_id, () =>
            Api.put(`/api/carts/${userId}/items/${item.product_id}`, { quantity: quantidade })
        );

    const removerItem = (item) =>
        executar(item.product_id, () => Api.delete(`/api/carts/${userId}/items/${item.product_id}`));

    const esvaziarCarrinho = async () => {
        setLimpando(true);

        try {
            await Api.delete(`/api/carts/${userId}`);
            setItensCart([]);
            setTotalItensCart(0);
            setMensagens({});
            setCupomAplicado("");
            setCampoCupom("");
        } catch {
            setErro(true);
        } finally {
            setLimpando(false);
            setConfirmandoLimpar(false);
        }
    };

    const aplicarCupom = (e) => {
        e.preventDefault();
        const codigo = campoCupom.trim().toUpperCase();

        if (!codigo) {
            setErroCupom("Digite o código do cupom.");
            return;
        }

        if (!CUPONS[codigo]) {
            setCupomAplicado("");
            setErroCupom("Este cupom é inválido.");
            return;
        }

        setErroCupom("");
        setCupomAplicado(codigo);
    };

    const removerCupom = () => {
        setCupomAplicado("");
        setCampoCupom("");
        setErroCupom("");
    };

    const subtotal = itens.reduce((soma, i) => soma + Math.round(Number(i.subtotal) * 100), 0);
    const totalUnidades = itens.reduce((soma, i) => soma + i.quantity, 0);
    const cupom = cupomAplicado ? CUPONS[cupomAplicado] : null;
    const cupomAtivo = Boolean(cupom) && subtotal >= VALOR_MINIMO_CUPOM * 100;

    let desconto = 0;
    if (cupomAtivo) {
        desconto =
            cupom.tipo === "percentual"
                ? Math.round((subtotal * cupom.valor) / 100)
                : Math.min(subtotal, cupom.valor * 100);
    }

    const total = subtotal - desconto;

    let conteudo;

    if (!userInfos) {
        conteudo = (
            <Aviso
                icone={ShoppingCart}
                titulo="Entre para ver seu carrinho"
                texto="Faça login para acessar os produtos que você adicionou."
            >
                <Link to="/usuario/login" state={{ from: location }} className={botaoPrimario}>
                    Entrar
                </Link>
            </Aviso>
        );
    } else if (carregando && itens.length === 0) {
        conteudo = <CarrinhoCarregando />;
    } else if (erro && itens.length === 0) {
        conteudo = (
            <Aviso
                icone={AlertCircle}
                titulo="Não conseguimos carregar o carrinho"
                texto="Verifique sua conexão e tente novamente."
            >
                <button type="button" onClick={carregar} className={botaoPrimario}>
                    Tentar novamente
                </button>
            </Aviso>
        );
    } else if (itens.length === 0) {
        conteudo = (
            <Aviso
                icone={ShoppingCart}
                titulo="Seu carrinho está vazio"
                texto="Que tal conhecer nossos produtos e escolher seus favoritos?"
            >
                <Link to="/catalogo" className={botaoPrimario}>
                    Ver produtos
                </Link>
            </Aviso>
        );
    } else {
        conteudo = (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_380px]">
                <section>
                    <ul className="space-y-4">
                        {itens.map((item) => (
                            <ItemCarrinho
                                key={item.product_id}
                                item={item}
                                ocupado={pendente === item.product_id || limpando}
                                mensagem={mensagens[item.product_id]}
                                onAlterar={alterarQuantidade}
                                onRemover={removerItem}
                            />
                        ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <Link
                            to="/catalogo"
                            className="text-sm font-semibold text-[#a66b24] underline-offset-4 transition hover:text-[#c38a3c] hover:underline"
                        >
                            ← Continuar comprando
                        </Link>

                        {confirmandoLimpar ? (
                            <div className="flex items-center gap-2 text-sm">
                                <span className="text-[#765e47]">Esvaziar o carrinho?</span>
                                <button
                                    type="button"
                                    onClick={esvaziarCarrinho}
                                    disabled={limpando}
                                    className="rounded-lg bg-[#b95b45] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#8f3f2d] disabled:opacity-60"
                                >
                                    {limpando ? "Esvaziando..." : "Sim"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setConfirmandoLimpar(false)}
                                    disabled={limpando}
                                    className="rounded-lg border border-[#e8d3b2] bg-white px-3 py-1.5 text-xs font-semibold text-[#765e47] transition hover:bg-[#fffdf8]"
                                >
                                    Não
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setConfirmandoLimpar(true)}
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b95b45] transition hover:text-[#8f3f2d]"
                            >
                                <Trash2 size={15} />
                                Esvaziar carrinho
                            </button>
                        )}
                    </div>
                </section>

                <aside className="rounded-3xl border border-[#ead9bd] bg-white p-6 shadow-[0_20px_50px_rgba(91,60,27,0.08)] lg:sticky lg:top-32">
                    <h2 className="rounded-xl bg-[#ffe9c7] px-4 py-2.5 text-lg font-bold text-[#a66b24]">
                        Resumo do carrinho
                    </h2>

                    <dl className="mt-6 space-y-3 text-sm text-[#765e47]">
                        <div className="flex justify-between">
                            <dt>
                                Subtotal ({totalUnidades} {totalUnidades === 1 ? "item" : "itens"})
                            </dt>
                            <dd className="font-semibold text-[#594332]">{formatarCentavos(subtotal)}</dd>
                        </div>

                        {cupomAtivo && (
                            <div className="flex justify-between text-[#5f8f45]">
                                <dt>Cupom {cupomAplicado}</dt>
                                <dd className="font-semibold">- {formatarCentavos(desconto)}</dd>
                            </div>
                        )}
                    </dl>

                    <div className="mt-5 border-t border-[#eee0ca] pt-5">
                        <p className="text-sm text-[#765e47]">Valor total</p>
                        {cupomAtivo && (
                            <p className="text-sm text-[#bd6255] line-through">{formatarCentavos(subtotal)}</p>
                        )}
                        <p className={`text-3xl font-bold ${cupomAtivo ? "text-[#5f8f45]" : "text-[#b98745]"}`}>
                            {formatarCentavos(total)}
                        </p>
                    </div>

                    <form onSubmit={aplicarCupom} className="mt-6">
                        <label htmlFor="cupom" className="mb-1.5 block text-sm font-semibold text-[#765e47]">
                            Cupom de desconto
                        </label>

                        {cupomAplicado ? (
                            <div className="flex items-center justify-between rounded-xl border border-[#cfdcbc] bg-[#f7fbf1] px-4 py-3 text-sm">
                                <span className="flex items-center gap-2 font-semibold text-[#5f8f45]">
                                    <Tag size={16} />
                                    {cupomAplicado}
                                </span>
                                <button
                                    type="button"
                                    onClick={removerCupom}
                                    aria-label="Remover cupom"
                                    className="rounded-lg p-1 text-[#5f8f45] transition hover:bg-[#e6f1da]"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <input
                                    id="cupom"
                                    type="text"
                                    value={campoCupom}
                                    onChange={(e) => {
                                        setCampoCupom(e.target.value);
                                        setErroCupom("");
                                    }}
                                    placeholder="Digite o código"
                                    autoComplete="off"
                                    aria-invalid={Boolean(erroCupom)}
                                    className={`min-w-0 flex-1 rounded-xl border bg-[#fffdf8] px-4 py-3 text-sm uppercase text-[#594332] outline-none transition placeholder:normal-case placeholder:text-[#b99a70] focus:ring-4 ${
                                        erroCupom
                                            ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                                            : "border-[#e8d3b2] focus:border-[#c38a3c] focus:ring-[#c38a3c]/20"
                                    }`}
                                />
                                <button
                                    type="submit"
                                    className="rounded-xl bg-[#ffd98c] px-4 py-3 text-sm font-bold text-[#594332] transition hover:bg-[#f5c765]"
                                >
                                    Aplicar
                                </button>
                            </div>
                        )}

                        {erroCupom && <p className="mt-1.5 text-xs text-red-600">{erroCupom}</p>}

                        {cupomAplicado && !cupomAtivo && (
                            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#9a6a1f]">
                                <Info size={14} className="mt-0.5 shrink-0" />
                                Este cupom vale para compras a partir de {formatarPreco(VALOR_MINIMO_CUPOM)}.
                            </p>
                        )}

                        {!cupomAplicado && !erroCupom && (
                            <p className="mt-1.5 text-xs text-[#ae8a5b]">
                                Cupons valem para compras a partir de {formatarPreco(VALOR_MINIMO_CUPOM)}.
                            </p>
                        )}
                    </form>

                    <button
                        type="button"
                        onClick={() => setAvisoCompra(true)}
                        className="mt-6 w-full rounded-xl bg-[#c38a3c] px-4 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#a66b24] hover:shadow-lg"
                    >
                        Finalizar compra
                    </button>

                    {avisoCompra && (
                        <p
                            role="status"
                            className="mt-3 flex items-start gap-2 rounded-xl border border-[#ead9bd] bg-[#fff9ef] px-3 py-2.5 text-xs text-[#765e47]"
                        >
                            <Info size={14} className="mt-0.5 shrink-0 text-[#c38a3c]" />
                            A finalização da compra ainda não está disponível neste projeto de portfólio.
                        </p>
                    )}
                </aside>
            </div>
        );
    }

    return (
        <main className="min-h-[70vh] bg-gradient-to-b from-[#fff9ef] via-[#fffdf9] to-[#fffdf9] px-4 pb-20 pt-10 sm:px-8 lg:px-14">
            <div className="mx-auto w-full max-w-[1300px] animate-fadeUp">
                <div className="mb-8 border-b border-[#eee5d8] pb-5">
                    <h1 className="text-2xl font-semibold text-[#49382d] sm:text-3xl">Meu carrinho</h1>
                    {userInfos && itens.length > 0 && (
                        <p className="mt-1 text-sm text-[#958576]">
                            {totalUnidades} {totalUnidades === 1 ? "unidade" : "unidades"} em{" "}
                            {itens.length} {itens.length === 1 ? "produto" : "produtos"}
                        </p>
                    )}
                </div>

                {conteudo}
            </div>
        </main>
    );
}