const compose = (...functions) => fnInit => functions.reduceRight((valorAtual , fn) => fn(valorAtual ), fnInit)
const pipe = (...functions) => fnInit => functions.reduce((valorAtual , fn) => fn(valorAtual ), fnInit)


// fn reutilizaveis
const ordenar = comparador => arr => [...arr].sort(comparador);
const selecionar = quantidade => arr => arr.slice(0, quantidade);
const filtrar = fnParametro => arr => arr.filter(fnParametro);
const filtrarPorAno = ano => item => item.dataCadastro.startsWith(String(ano));
const mapear = fnParametro => arr => arr.map(fnParametro);

// funcoes de filtragem de vendas
const totalVendas = valueInit => arr => arr.reduce((acc, valorAtual) => {
  return acc + valorAtual.total
}, valueInit);

const exibirRelatorio = total => `O total de vendas é: ${total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`;

const dados = {
  produtos: [
    { id: 1, nome: "Notebook Dell", categoria: "Eletrônicos", preco: 4500, estoque: 15, avaliacao: 4.5, tags: ["computador", "trabalho"], ativo: true, dataCadastro: "2024-01-15" },
    { id: 2, nome: "Mouse Logitech", categoria: "Periféricos", preco: 180, estoque: 80, avaliacao: 4.8, tags: ["acessório", "trabalho"], ativo: true, dataCadastro: "2024-02-10" },
    { id: 3, nome: "Teclado Mecânico", categoria: "Periféricos", preco: 350, estoque: 0, avaliacao: 4.2, tags: ["acessório", "gamer"], ativo: false, dataCadastro: "2024-01-28" },
    { id: 4, nome: "Monitor LG 27'", categoria: "Eletrônicos", preco: 1800, estoque: 8, avaliacao: 4.7, tags: ["monitor", "trabalho"], ativo: true, dataCadastro: "2024-03-05" },
    { id: 5, nome: "Headset Gamer", categoria: "Periféricos", preco: 420, estoque: 32, avaliacao: 3.9, tags: ["gamer", "áudio"], ativo: true, dataCadastro: "2024-03-18" },
    { id: 6, nome: "Cadeira Gamer", categoria: "Móveis", preco: 1200, estoque: 5, avaliacao: 4.1, tags: ["gamer", "ergonomia"], ativo: true, dataCadastro: "2024-02-22" },
    { id: 7, nome: "Webcam Full HD", categoria: "Periféricos", preco: 290, estoque: 0, avaliacao: 3.7, tags: ["acessório", "streaming"], ativo: false, dataCadastro: "2024-01-05" },
    { id: 8, nome: "SSD 1TB", categoria: "Armazenamento", preco: 380, estoque: 50, avaliacao: 4.9, tags: ["hardware", "performance"], ativo: true, dataCadastro: "2024-04-01" },
    { id: 9, nome: "Placa de Vídeo RTX", categoria: "Eletrônicos", preco: 3200, estoque: 3, avaliacao: 4.6, tags: ["gamer", "hardware"], ativo: true, dataCadastro: "2024-03-30" },
    { id: 10, nome: "Mesa Digitalizadora", categoria: "Periféricos", preco: 650, estoque: 12, avaliacao: 4.3, tags: ["design", "criativo"], ativo: true, dataCadastro: "2024-02-14" },
    { id: 11, nome: "Fonte 650W", categoria: "Armazenamento", preco: 420, estoque: 20, avaliacao: 4.4, tags: ["hardware", "performance"], ativo: true, dataCadastro: "2024-04-10" },
    { id: 12, nome: "Suporte Monitor", categoria: "Móveis", preco: 180, estoque: 0, avaliacao: 4.0, tags: ["ergonomia", "trabalho"], ativo: false, dataCadastro: "2024-01-20" },
  ],

  vendas: [
    { produtoId: 1, quantidade: 3, total: 13500, data: "2024-04-01", vendedor: "Carlos" },
    { produtoId: 2, quantidade: 10, total: 1800, data: "2024-04-02", vendedor: "Ana" },
    { produtoId: 4, quantidade: 2, total: 3600, data: "2024-04-02", vendedor: "Carlos" },
    { produtoId: 8, quantidade: 15, total: 5700, data: "2024-04-03", vendedor: "João" },
    { produtoId: 9, quantidade: 1, total: 3200, data: "2024-04-03", vendedor: "Ana" },
    { produtoId: 5, quantidade: 5, total: 2100, data: "2024-04-04", vendedor: "João" },
    { produtoId: 1, quantidade: 2, total: 9000, data: "2024-04-05", vendedor: "Ana" },
    { produtoId: 6, quantidade: 1, total: 1200, data: "2024-04-05", vendedor: "Carlos" },
    { produtoId: 10, quantidade: 3, total: 1950, data: "2024-04-06", vendedor: "João" },
    { produtoId: 2, quantidade: 8, total: 1440, data: "2024-04-07", vendedor: "Carlos" },
  ]
};


// filtrar por categoria 
// filtrar produtos ativos
// ordernar pelo preco
// ordernar por avaliacao
// filtrar por data / filtrar(item => item.dataCadastro === 2024-03-05)

const filterProductsResult = pipe(
  // filtrar(item => item.categoria === "Periféricos"),
  filtrar(filtrarPorAno(2024)),
  filtrar(item => item.ativo === true),
  ordenar((itemA, itemB) => itemB.preco - itemA.preco),
  selecionar(10),
  // mapear(item => ({nome: item.nome, qtdEstoque: item.estoque}))
);

console.table(filterProductsResult(dados.produtos))

const filterVendasResult = pipe(
  filtrar(nome => nome.vendedor === "Carlos"),
  ordenar((a, b) => b.total - a.total),
  totalVendas(0),
  exibirRelatorio,
);

console.table(filterVendasResult(dados.vendas))

// generator para processar grandes volumes de dados e nao travar tudo
function* processarLotes(dados, tamanhoLote, fnProcessador){
  for(let i = 0; i < dados.length; i += tamanhoLote){
    const lote = dados.slice(i, i + tamanhoLote);
    yield fnProcessador(lote)
  }
};

const testeProcessarLotes = processarLotes(dados.produtos, 2, filterProductsResult)

const lote1 = testeProcessarLotes.next();
console.log('lote:', lote1.value); // O resultado do processamento

// memoização para cache de resultados
const memoize = fn => {
  const cache = new Map();

  return (...args) => {
    const key = JSON.stringify(args)

    if(cache.has(key)) return cache.get(key)
    
    const resultado = fn(...args);
    cache.set(key, resultado);
    return resultado
  
  };
};

const filterComMemoizacao = memoize(filterProductsResult)

// Primeira chamada - calcula o tempo
console.time('Primeira');
console.table(filterComMemoizacao(dados.produtos));
console.timeEnd('Primeira');

// Segunda chamada - cache
console.time('Segunda');
console.table(filterComMemoizacao(dados.produtos));
console.timeEnd('Segunda'); // mais rápido




