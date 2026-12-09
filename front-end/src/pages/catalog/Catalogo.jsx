import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

import Api from "../../servises";
import { Context } from "../../context";
import carrinho from "../../assets/img/carrinho-de-compras.png";

const baseUrl = (Api.defaults.baseURL || "").replace(/\/$/, "");

const urlImagem = (produto) =>
    produto.image_url ? `${baseUrl}${produto.image_url}` : null;

const formatarPreco = (valor) =>
    Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });

function Produto({ produto }) {
    const { userInfos } = useContext(Context);
    const navigate = useNavigate();
    const location = useLocation();

    const [adicionado, setAdicionado] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [mensagemErro, setMensagemErro] = useState("");
    const [imagemQuebrada, setImagemQuebrada] = useState(false);
    const timerSucessoRef = useRef(null);
    const timerErroRef = useRef(null);

    const imagem = urlImagem(produto);
    const esgotado = produto.stock <= 0;
    const poucasUnidades = produto.stock > 0 && produto.stock <= 5;
    const emOferta = produto.on_offer && produto.offer_value != null;

    useEffect(() => {
        return () => {
            clearTimeout(timerSucessoRef.current);
            clearTimeout(timerErroRef.current);
        };
    }, []);

    const handleAdicionarCarrinho = async () => {
        if (!userInfos) {
            navigate("/usuario/login", { state: { from: location } });
            return;
        }

        if (esgotado || enviando) {
            return;
        }

        setEnviando(true);
        setMensagemErro("");

        try {
            await Api.post(`/api/carts/${userInfos.id}/items`, {
                product_id: produto.id,
                quantity: 1,
            });

            setAdicionado(true);
            clearTimeout(timerSucessoRef.current);
            timerSucessoRef.current = setTimeout(() => setAdicionado(false), 2000);
        } catch (error) {
            setMensagemErro(
                error.response?.data?.message ||
                    "Não foi possível adicionar ao carrinho."
            );
            clearTimeout(timerErroRef.current);
            timerErroRef.current = setTimeout(() => setMensagemErro(""), 4000);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <article
            className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl ${
                adicionado
                    ? "border-[#a5ce91] bg-[#f5fbef]"
                    : "border-[#eee5d8] hover:border-[#e2c69e]"
            }`}
        >
            <div className="relative flex h-[260px] w-full items-center justify-center overflow-hidden bg-[#faf7f1] p-5 sm:h-[280px]">
                {imagem && !imagemQuebrada ? (
                    <img
                        src={imagem}
                        alt={produto.product_name}
                        loading="lazy"
                        onError={() => setImagemQuebrada(true)}
                        className={`h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-110 ${
                            esgotado ? "opacity-50 grayscale" : ""
                        }`}
                    />
                ) : (
                    <span className="text-6xl text-[#d9bd92]">✿</span>
                )}

                {emOferta && !esgotado && (
                    <span className="absolute left-4 top-4 rounded-full bg-[#b95b45] px-4 py-1.5 text-xs font-bold tracking-wide text-white shadow-sm">
                        OFERTA
                    </span>
                )}

                {esgotado && (
                    <span className="absolute left-4 top-4 rounded-full bg-[#6f6258] px-4 py-1.5 text-xs font-bold tracking-wide text-white shadow-sm">
                        ESGOTADO
                    </span>
                )}

                {poucasUnidades && (
                    <span className="absolute bottom-4 left-4 rounded-full bg-[#fff1d6] px-3 py-1 text-xs font-semibold text-[#9a6a1f] shadow-sm">
                        Últimas {produto.stock} unidades
                    </span>
                )}

                <button
                    type="button"
                    onClick={handleAdicionarCarrinho}
                    disabled={esgotado || enviando}
                    aria-label={`Adicionar ${produto.product_name} ao carrinho`}
                    title={esgotado ? "Produto esgotado" : "Adicionar ao carrinho"}
                    className={`absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full shadow-md transition-all duration-300 hover:scale-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 ${
                        adicionado
                            ? "bg-[#83b86d]"
                            : "bg-[#f5d7a9] hover:bg-[#eec181]"
                    }`}
                >
                    {adicionado ? (
                        <span className="text-xl font-bold text-white">✓</span>
                    ) : (
                        <img src={carrinho} alt="" className="h-6 w-6 object-contain" />
                    )}
                </button>
            </div>

            <div className="flex flex-1 flex-col p-5">
                {produto.category && (
                    <span className="text-[11px] font-bold uppercase tracking-[2px] text-[#b99a70]">
                        {produto.category}
                    </span>
                )}

                <h2 className="mt-1 min-h-[52px] text-lg font-semibold leading-snug text-[#49382d]">
                    {produto.product_name}
                </h2>

                <div className="mt-3 min-h-[65px]">
                    {emOferta ? (
                        <div className="flex flex-col gap-1">
                            <span className="text-sm text-[#9b8c7e]">
                                De:{" "}
                                <span className="text-[#bd6255] line-through">
                                    {formatarPreco(produto.value)}
                                </span>
                            </span>

                            <span className="text-xl font-bold text-[#b98745]">
                                Por: {formatarPreco(produto.final_value)}
                            </span>
                        </div>
                    ) : (
                        <span className="text-xl font-bold text-[#b98745]">
                            {formatarPreco(produto.value)}
                        </span>
                    )}
                </div>

                <p
                    className="mt-3 line-clamp-3 min-h-[66px] text-sm leading-6 text-[#857568]"
                    title={produto.description}
                >
                    {produto.description}
                </p>

                <button
                    type="button"
                    onClick={handleAdicionarCarrinho}
                    disabled={esgotado || enviando}
                    className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${
                        adicionado
                            ? "bg-[#83b86d] text-white"
                            : "bg-[#f5e5cd] text-[#76552e] hover:bg-[#e9d0a9] disabled:hover:bg-[#f5e5cd]"
                    }`}
                >
                    {esgotado ? (
                        "Produto esgotado"
                    ) : adicionado ? (
                        <>
                            <span>✓</span>
                            Adicionado ao carrinho
                        </>
                    ) : (
                        <>
                            <span>+</span>
                            {enviando ? "Adicionando..." : "Adicionar ao carrinho"}
                        </>
                    )}
                </button>

                {mensagemErro && (
                    <p role="alert" className="mt-3 text-center text-xs text-red-600">
                        {mensagemErro}
                    </p>
                )}
            </div>
        </article>
    );
}

function ProdutoCarregando() {
    return (
        <div className="animate-pulse overflow-hidden rounded-2xl border border-[#eee5d8] bg-white">
            <div className="h-[260px] bg-[#f3ece0] sm:h-[280px]" />
            <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 rounded bg-[#f3ece0]" />
                <div className="h-5 w-3/4 rounded bg-[#f3ece0]" />
                <div className="h-6 w-1/2 rounded bg-[#f3ece0]" />
                <div className="h-12 rounded-xl bg-[#f3ece0]" />
            </div>
        </div>
    );
}

export default function Catalogo() {
    const { productList, setProductList } = useContext(Context);

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(false);
    const [busca, setBusca] = useState("");
    const [filtro, setFiltro] = useState("todos");

    const carregar = useCallback(async () => {
        setCarregando(true);
        setErro(false);

        try {
            const { data } = await Api.get("/api/products");
            setProductList(data);
        } catch {
            setErro(true);
        } finally {
            setCarregando(false);
        }
    }, [setProductList]);

    useEffect(() => {
        carregar();
    }, [carregar]);

    const produtos = Array.isArray(productList) ? productList : [];

    const categorias = useMemo(
        () =>
            [...new Set(produtos.map((p) => p.category).filter(Boolean))].sort((a, b) =>
                a.localeCompare(b, "pt-BR")
            ),
        [produtos]
    );

    const filtrados = useMemo(() => {
        const termo = busca.trim().toLowerCase();

        return produtos.filter((p) => {
            if (filtro === "ofertas" && !p.on_offer) return false;
            if (filtro !== "todos" && filtro !== "ofertas" && p.category !== filtro) return false;
            if (termo && !`${p.product_name} ${p.description || ""}`.toLowerCase().includes(termo)) {
                return false;
            }
            return true;
        });
    }, [produtos, busca, filtro]);

    const limparFiltros = () => {
        setBusca("");
        setFiltro("todos");
    };

    const chip = (valor, rotulo) => (
        <button
            key={valor}
            type="button"
            onClick={() => setFiltro(valor)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 sm:text-sm ${
                filtro === valor
                    ? "border-[#c38a3c] bg-[#c38a3c] text-white shadow-sm"
                    : "border-[#eee5d8] bg-white text-[#765e47] hover:border-[#e2c69e] hover:text-[#a66b24]"
            }`}
        >
            {rotulo}
        </button>
    );

    return (
        <main className="min-h-[70vh] bg-[#fffdf9] pb-20">
            <section className="relative overflow-hidden bg-gradient-to-br from-[#fff3df] via-[#ffebce] to-[#f5dfbd] px-6 py-16 text-center sm:py-20">
                <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/40 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-[#d9a85e]/15 blur-3xl" />

                <div className="relative z-10 mx-auto max-w-3xl">
                    <span className="inline-block rounded-full border border-[#dfc49f] bg-white/60 px-5 py-2 text-xs font-bold tracking-[3px] text-[#a97836]">
                        NOSSA COLEÇÃO
                    </span>

                    <h1 className="mt-7 text-3xl font-semibold leading-tight text-[#49382d] sm:text-4xl md:text-5xl">
                        Nosso jeitinho{" "}
                        <span className="bg-gradient-to-r from-[#a66ac5] via-[#df7892] to-[#d6a044] bg-clip-text font-serif italic text-transparent">
                            Vita Bloom
                        </span>
                        <br className="hidden sm:block" /> de ser com{" "}
                        <span className="text-[#c45c50]">amor ❤️</span>
                    </h1>

                    <p className="mx-auto mt-5 text-sm leading-7 text-[#857362] sm:text-base">
                        Descubra nossa coleção de produtos e encontre o cuidado ideal para
                        valorizar sua beleza natural.
                    </p>

                    <div className="mx-auto mt-8 h-1 w-16 rounded-full bg-[#d3a15c]" />
                </div>
            </section>

            <section className="mx-auto max-w-[1500px] px-6 pt-14 sm:px-10 lg:px-14">
                <div className="mb-6 flex flex-col gap-4 border-b border-[#eee5d8] pb-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-[#49382d] sm:text-2xl">
                            Nossos produtos
                        </h2>
                        <p className="mt-1 text-sm text-[#958576]">Escolha seus favoritos.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative w-full sm:w-72">
                            <Search
                                size={17}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#b99a70]"
                            />
                            <input
                                type="search"
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                                placeholder="Buscar produto"
                                aria-label="Buscar produto"
                                className="w-full rounded-xl border border-[#e8d3b2] bg-white py-2.5 pl-11 pr-4 text-sm text-[#594332] outline-none transition placeholder:text-[#b99a70] focus:border-[#c38a3c] focus:ring-4 focus:ring-[#c38a3c]/20"
                            />
                        </div>

                        <span className="shrink-0 rounded-full bg-[#f8eddf] px-4 py-2 text-xs font-semibold text-[#a97836] sm:text-sm">
                            {filtrados.length} {filtrados.length === 1 ? "produto" : "produtos"}
                        </span>
                    </div>
                </div>

                {produtos.length > 0 && (
                    <div className="mb-9 flex flex-wrap gap-2">
                        {chip("todos", "Todos")}
                        {chip("ofertas", "Ofertas")}
                        {categorias.map((c) => chip(c, c))}
                    </div>
                )}

                {carregando && produtos.length === 0 ? (
                    <div className="grid grid-cols-1 items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <ProdutoCarregando key={i} />
                        ))}
                    </div>
                ) : erro && produtos.length === 0 ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#e6d5bc] bg-[#fffaf3] px-6 text-center">
                        <span className="text-5xl text-[#c99b5b]">✿</span>
                        <h3 className="mt-5 text-xl font-semibold text-[#574638]">
                            Não conseguimos carregar os produtos
                        </h3>
                        <p className="mt-2 text-sm text-[#958576]">
                            Verifique sua conexão e tente novamente.
                        </p>
                        <button
                            type="button"
                            onClick={carregar}
                            className="mt-6 rounded-xl bg-[#c38a3c] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#a66b24]"
                        >
                            Tentar novamente
                        </button>
                    </div>
                ) : filtrados.length > 0 ? (
                    <div className="grid grid-cols-1 items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {filtrados.map((produto) => (
                            <Produto key={produto.id} produto={produto} />
                        ))}
                    </div>
                ) : (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#e6d5bc] bg-[#fffaf3] px-6 text-center">
                        <span className="text-5xl text-[#c99b5b]">✿</span>
                        <h3 className="mt-5 text-xl font-semibold text-[#574638]">
                            Nenhum produto encontrado
                        </h3>
                        <p className="mt-2 text-sm text-[#958576]">
                            {produtos.length === 0
                                ? "Não há produtos disponíveis no momento."
                                : "Nenhum produto combina com a sua busca."}
                        </p>
                        {produtos.length > 0 && (
                            <button
                                type="button"
                                onClick={limparFiltros}
                                className="mt-6 rounded-xl border border-[#e8d3b2] bg-white px-6 py-3 text-sm font-semibold text-[#a66b24] transition hover:bg-[#fffdf8]"
                            >
                                Limpar filtros
                            </button>
                        )}
                    </div>
                )}
            </section>
        </main>
    );
}