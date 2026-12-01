/* ==========================================================================
   PROJETO : 3B Burguers
   ARQUIVO : script.js · Versão 3.7.0
   DESCRIÇÃO: Comportamentos gerais, busca em tempo real e carrinho.
   ========================================================================== */

'use strict';

/* ==========================================================================
   00. CONFIGURAÇÕES E CONSTANTES
   ========================================================================== */
const CONFIG = {
  whatsapp: '5511995988596',
  endereco: 'Rua Francisca Júlia, 340, Santana, São Paulo - SP, 02403-011',
  sliderIntervalo: 5000,
  cookieChave: '3b_cookie_consent',
  cookieVersao: 1, // aumente quando o texto do banner mudar: o banner volta a aparecer
  mensagemPadrao: 'Olá! Vim pelo site da 3B Burguers e quero fazer um pedido.',
  // Funcionamento no fuso de São Paulo. Dias: 0 = domingo … 6 = sábado. Horas cheias, de 0 a 23.
  horario: { dias: [3, 4, 5, 6, 0], abre: 18, fecha: 23 }
};

const MAPA_URL = 'https://www.google.com/maps?q=' + encodeURIComponent(CONFIG.endereco) + '&output=embed';

/* ==========================================================================
   01. UTILITÁRIOS E PARSER
   ========================================================================== */
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const $ = (id) => document.getElementById(id);

function el(tag, classe, texto) {
  const node = document.createElement(tag);
  if (classe) node.className = classe;
  if (texto !== undefined) node.textContent = texto;
  return node;
}

function abrirModal(id) {
  const dialog = $(id);
  if (dialog && !dialog.open) dialog.showModal();
}

// Remove acentos e deixa minúsculo para buscas precisas
function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Converte linhas "Nome|Descrição|Preço|Imagem" em objetos. Preço "null" ou inválido = a confirmar.
function parseDados(dados) {
  return dados.split('\n')
    .map(linha => linha.trim())
    .filter(Boolean)
    .map(linha => {
      const [nome = '', desc = '', precoStr = '', img = ''] = linha.split('|').map(p => p.trim());
      const preco = parseFloat(precoStr.replace(',', '.'));
      return { nome, desc, preco: Number.isFinite(preco) ? preco : null, img };
    });
}

/* ==========================================================================
   02. SLIDER DA HERO
   ========================================================================== */
function initSlider() {
  const slides = [...document.querySelectorAll('.hero__slide')];
  const dotsContainer = $('hero-dots');
  if (slides.length < 2) return;
  
  let atual = 0;
  let timer = null;

  const irParaSlide = (index) => {
    slides[atual].classList.remove('hero__slide--active');
    atual = index;
    slides[atual].classList.add('hero__slide--active');
    [...dotsContainer.children].forEach((dot, i) => {
      dot.setAttribute('aria-current', String(i === atual));
    });
  };

  const iniciarTimer = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearInterval(timer);
    timer = setInterval(() => irParaSlide((atual + 1) % slides.length), CONFIG.sliderIntervalo);
  };

  slides.forEach((_, i) => {
    const btn = el('button', 'hero__dot-btn');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Mostrar imagem ${i + 1} de ${slides.length}`);
    btn.addEventListener('click', () => { irParaSlide(i); iniciarTimer(); });
    dotsContainer.appendChild(btn);
  });

  irParaSlide(0);
  iniciarTimer();
}

/* ==========================================================================
   03. MENU MOBILE
   ========================================================================== */
function initMenu() {
  const toggle = document.querySelector('.header__toggle');
  const menu = $('menu-principal');
  if (!toggle || !menu) return;

  const fecharMenu = () => {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('header__menu--open');
  };

  toggle.addEventListener('click', () => {
    const estaAberto = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!estaAberto));
    menu.classList.toggle('header__menu--open', !estaAberto);
  });

  menu.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) fecharMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      fecharMenu();
      toggle.focus();
    }
  });
}

/* ==========================================================================
   04. RENDERIZAÇÃO DO CARDÁPIO E BUSCA
   ========================================================================== */
const itensPorId = new Map();
const carrinho = new Map();

function criarControles(id) {
  const qtd = carrinho.get(id) || 0;

  if (qtd === 0) {
    const add = el('button', 'btn btn--primary', 'Adicionar');
    add.type = 'button';
    add.setAttribute('aria-label', `Adicionar ${itensPorId.get(id).nome} ao pedido`);
    add.addEventListener('click', () => alterarQtd(id, 1));
    return add;
  }

  const box = el('div', 'qty');
  const menos = el('button', '', '−');
  const mais = el('button', '', '+');
  menos.type = mais.type = 'button';
  const nome = itensPorId.get(id).nome;
  menos.setAttribute('aria-label', `Diminuir ${nome}`);
  mais.setAttribute('aria-label', `Aumentar ${nome}`);
  const saida = el('output', '', String(qtd));

  menos.addEventListener('click', () => alterarQtd(id, -1));
  mais.addEventListener('click', () => alterarQtd(id, 1));

  box.append(menos, saida, mais);
  return box;
}

function criarCartao(id, item, index) {
  const card = el('article', 'card');
  card.dataset.id = id;
  // Salva dados normalizados para busca
  card.dataset.busca = normalizar(`${item.nome} ${item.desc || ''}`);

  const media = el('div', 'card__media');
  media.appendChild(el('span', 'card__placeholder', '3B'));
  media.appendChild(el('span', 'card__index', String(index).padStart(2, '0')));

  if (item.img) {
    const img = el('img');
    img.alt = item.nome;
    img.loading = 'lazy';
    img.decoding = 'async';
    // A <img> entra no DOM de imediato: com loading="lazy", uma imagem fora do DOM nunca carrega.
    // Se o arquivo não existir, ela é removida e fica o selo "3B".
    img.addEventListener('load', () => media.querySelector('.card__placeholder')?.remove());
    img.addEventListener('error', () => img.remove());
    img.src = item.img;
    media.insertBefore(img, media.firstChild);
  }

  const corpo = el('div', 'card__body');
  corpo.appendChild(el('h4', 'card__name', item.nome));
  if (item.desc) corpo.appendChild(el('p', 'card__desc', item.desc));

  const rodape = el('div', 'card__foot');
  const precoFormatado = item.preco === null 
    ? el('span', 'card__price card__price--na', 'Valor a confirmar') 
    : el('span', 'card__price', brl.format(item.preco));
  
  rodape.appendChild(precoFormatado);
  const ctrl = el('div', 'card__ctrl');
  ctrl.appendChild(criarControles(id));
  rodape.appendChild(ctrl);

  corpo.appendChild(rodape);
  card.append(media, corpo);
  return card;
}

function renderCardapio() {
  const lista = $('cardapio-lista');
  const chips = $('chips');
  
  // Páginas sem cardápio (privacidade, termos, cookies) não renderizam nada
  if (!lista || !chips) return;

  if (typeof window.CARDAPIO === 'undefined') {
    console.error('Erro: cardapio.js não foi carregado.');
    return;
  }

  window.CARDAPIO.forEach(cat => {
    const itensDaCategoria = parseDados(cat.dados || '');
    if (itensDaCategoria.length === 0) return;

    const secao = el('div', 'menu__category');
    secao.id = `cat-${cat.id}`;
    secao.dataset.catId = cat.id;
    secao.appendChild(el('h3', 'menu__category-title', cat.titulo));

    const grade = el('div', 'menu__grid');
    itensDaCategoria.forEach((item, i) => {
      const id = `${cat.id}-${i}`;
      itensPorId.set(id, item);
      const cartao = criarCartao(id, item, i + 1);
      cartao.dataset.busca += ' ' + normalizar(cat.titulo);
      grade.appendChild(cartao);
    });
    
    secao.appendChild(grade);
    lista.appendChild(secao);

    // Chip de navegação
    const chip = el('a', '', cat.curto || cat.titulo.split(' · ')[0]);
    chip.href = `#cat-${cat.id}`;
    chip.dataset.chipCat = cat.id;
    chips.appendChild(chip);
  });
}

// === FILTRO DE BUSCA ===
function filtrarCardapio(termo) {
  const busca = normalizar(termo.trim());
  const info = $('busca-info');
  const vazio = $('busca-vazio');
  let totalVisivel = 0;

  document.querySelectorAll('.menu__category').forEach(cat => {
    const catId = cat.dataset.catId;
    let visiveisNaCat = 0;

    cat.querySelectorAll('.card').forEach(card => {
      const combina = !busca || card.dataset.busca.includes(busca);
      card.hidden = !combina;
      if (combina) visiveisNaCat++;
    });

    cat.hidden = visiveisNaCat === 0;

    const chip = document.querySelector(`.chips a[data-chip-cat="${catId}"]`);
    if (chip) chip.hidden = cat.hidden;

    totalVisivel += visiveisNaCat;
  });

  if (busca) {
    info.textContent = totalVisivel > 0 
      ? `${totalVisivel} ${totalVisivel === 1 ? 'item encontrado' : 'itens encontrados'}.` 
      : '';
    vazio.hidden = totalVisivel > 0;
  } else {
    info.textContent = '';
    vazio.hidden = true;
  }
}

function initBusca() {
  const campo = $('busca');
  if (!campo) return;
  campo.addEventListener('input', () => filtrarCardapio(campo.value));
}

/* Destaca o chip da categoria que está na tela enquanto a pessoa rola */
function initChipAtivo() {
  const chips = $('chips');
  const categorias = [...document.querySelectorAll('.menu__category')];
  if (!chips || !categorias.length || !('IntersectionObserver' in window)) return;

  const visiveis = new Set();

  const marcar = (catId) => {
    chips.querySelectorAll('a').forEach(a => {
      if (a.dataset.chipCat === catId) {
        a.setAttribute('aria-current', 'true');
        // Rola só a barra de chips (não a página) para manter o ativo à vista
        chips.scrollTo({ left: a.offsetLeft - (chips.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
      } else {
        a.removeAttribute('aria-current');
      }
    });
  };

  // A margem superior desconta o header + a barra de chips
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(e => e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target));
    const atual = categorias.find(c => visiveis.has(c));
    marcar(atual ? atual.dataset.catId : null);
  }, { rootMargin: '-140px 0px -55% 0px' });

  categorias.forEach(c => observador.observe(c));
}

/* ==========================================================================
   05. CARRINHO
   ========================================================================== */
function totais() {
  let total = 0, qtd = 0, semPreco = false;
  carrinho.forEach((quantidade, id) => {
    const item = itensPorId.get(id);
    qtd += quantidade;
    if (item.preco === null) semPreco = true;
    else total += item.preco * quantidade;
  });
  return { total, qtd, semPreco };
}

function alterarQtd(id, delta) {
  const novaQtd = (carrinho.get(id) || 0) + delta;
  if (novaQtd <= 0) carrinho.delete(id);
  else carrinho.set(id, novaQtd);

  const noModal = $('modal-carrinho').open;
  atualizarControlesDoCartao(id);
  atualizarCarrinho();

  // Devolve o foco ao controle recriado (teclado e leitor de tela)
  const raiz = noModal
    ? $('cart-list').querySelector(`[data-id="${id}"]`)
    : document.querySelector(`.card[data-id="${id}"] .card__ctrl`);
  const botoes = raiz ? raiz.querySelectorAll('button') : [];
  botoes[delta < 0 ? 0 : botoes.length - 1]?.focus();
}

function atualizarControlesDoCartao(id) {
  document.querySelector(`.card[data-id="${id}"] .card__ctrl`)?.replaceChildren(criarControles(id));
}

function atualizarCarrinho() {
  const { total, qtd } = totais();

  $('cart-bar').hidden = qtd === 0;
  $('cart-count').textContent = String(qtd);
  $('cart-total').textContent = total > 0 ? brl.format(total) : '';

  if ($('modal-carrinho').open) {
    if (qtd === 0) $('modal-carrinho').close();
    else renderListaCarrinho();
  }
}

function renderListaCarrinho() {
  const ul = $('cart-list');
  ul.replaceChildren();
  
  carrinho.forEach((qtd, id) => {
    const item = itensPorId.get(id);
    const li = el('li', 'cart-item');
    li.dataset.id = id;
    
    li.appendChild(el('span', 'cart-item__name', item.nome));
    li.appendChild(criarControles(id));
    li.appendChild(el('span', 'cart-item__price', 
      item.preco === null ? 'A confirmar' : brl.format(item.preco * qtd)
    ));
    
    ul.appendChild(li);
  });

  const { total, semPreco } = totais();
  $('cart-sum').textContent = brl.format(total) + (semPreco ? ' + itens a confirmar' : '');
  $('cart-note').hidden = !semPreco;
}

function gerarMensagemPedido() {
  const linhas = [];
  carrinho.forEach((qtd, id) => {
    const item = itensPorId.get(id);
    linhas.push(`${qtd}x ${item.nome} ` + (item.preco === null ? '(valor a confirmar)' : `- ${brl.format(item.preco * qtd)}`));
  });
  
  const { total, semPreco } = totais();
  return [
    'Olá! Vim pelo site e quero fazer este pedido:', 
    '', 
    ...linhas, 
    '', 
    `Total: ${brl.format(total)}` + (semPreco ? ' (mais os itens a confirmar)' : '')
  ].join('\n');
}

function initCarrinho() {
  if (!$('cart-bar')) return;

  $('cart-bar').addEventListener('click', () => {
    renderListaCarrinho();
    abrirModal('modal-carrinho');
  });

  $('cart-clear').addEventListener('click', () => {
    carrinho.clear();
    // Reseta todos os cartões visíveis
    document.querySelectorAll('.card').forEach(card => atualizarControlesDoCartao(card.dataset.id));
    atualizarCarrinho();
    $('modal-carrinho').close();
  });

  $('cart-send').addEventListener('click', () => {
    $('modal-carrinho').close();
    abrirWhatsApp(gerarMensagemPedido());
  });
}

/* ==========================================================================
   06. WHATSAPP E MODAIS
   ========================================================================== */
let mensagemParaEnviar = CONFIG.mensagemPadrao;

function abrirWhatsApp(msg) {
  mensagemParaEnviar = msg || CONFIG.mensagemPadrao;
  $('wa-error').hidden = true;
  abrirModal('modal-whatsapp');
}

function initModais() {
  document.querySelectorAll('[data-fechar]').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('dialog').close());
  });

  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  });

  document.querySelectorAll('[data-whatsapp]').forEach(btn => {
    btn.addEventListener('click', () => abrirWhatsApp());
  });

  $('wa-confirm').addEventListener('click', () => {
    if (CONFIG.whatsapp.includes('INSERIR')) {
      const err = $('wa-error');
      err.textContent = 'Número de WhatsApp não configurado.';
      err.hidden = false;
      return;
    }
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(mensagemParaEnviar)}`, '_blank', 'noopener,noreferrer');
    $('modal-whatsapp').close();
  });
}

/* ==========================================================================
   07. LGPD / COOKIES
   ========================================================================== */
/** @returns {object|null} escolha salva, ou null se não houver ou se a versão do banner mudou */
function lerConsentimento() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CONFIG.cookieChave));
    return salvo && salvo.version === CONFIG.cookieVersao ? salvo : null;
  } catch (e) { return null; }
}

function initCookies() {
  const banner = $('cookie-banner');
  const categorias = { preferences: 'ck-preferences', analytics: 'ck-analytics', marketing: 'ck-marketing' };
  banner.hidden = lerConsentimento() !== null;

  // Mantém o WhatsApp flutuante e a barra do carrinho acima do banner enquanto ele estiver visível
  const ajustarAltura = () => {
    document.documentElement.style.setProperty('--banner-h', banner.hidden ? '0px' : `${banner.offsetHeight}px`);
  };
  ajustarAltura();
  window.addEventListener('resize', ajustarAltura);

  // Grava a escolha por categoria, com data e versão do texto
  const salvar = (escolha) => {
    try {
      localStorage.setItem(CONFIG.cookieChave, JSON.stringify({ version: CONFIG.cookieVersao, date: new Date().toISOString(), ...escolha }));
    } catch (e) { /* storage bloqueado: a escolha vale só nesta visita */ }
    banner.hidden = true;
    ajustarAltura();
    $('modal-cookies').close();
    // Scripts opcionais (GA4, Pixel) entrariam aqui, só se a categoria estiver true. Sem IDs reais, nada é carregado.
  };

  document.querySelector('[data-cookie-accept]').addEventListener('click', () => salvar({ preferences: true, analytics: true, marketing: true }));
  document.querySelector('[data-cookie-reject]').addEventListener('click', () => salvar({ preferences: false, analytics: false, marketing: false }));

  document.querySelectorAll('[data-cookie-config]').forEach(btn => btn.addEventListener('click', () => {
    const atual = lerConsentimento() || {};
    Object.entries(categorias).forEach(([chave, id]) => { $(id).checked = Boolean(atual[chave]); });
    abrirModal('modal-cookies');
  }));

  $('cookies-save').addEventListener('click', () => {
    const escolha = {};
    Object.entries(categorias).forEach(([chave, id]) => { escolha[chave] = $(id).checked; });
    salvar(escolha);
  });
}

/* ==========================================================================
   08. MAPA SOB DEMANDA
   ========================================================================== */
function initMapa() {
  const btn = document.querySelector('.map__load');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const iframe = el('iframe');
    iframe.src = MAPA_URL;
    iframe.title = 'Mapa da localização da 3B Burguers';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    $('mapa').replaceChildren(iframe);
  });
}

/* ==========================================================================
   09. STATUS DA LOJA (ABERTO / FECHADO)
   ========================================================================== */
const DIAS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DIAS_PT = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

function initStatusLoja() {
  const selo = $('status-loja');
  if (!selo) return;

  const { dias, abre, fecha } = CONFIG.horario;

  const atualizar = () => {
    // Dia e hora sempre no fuso de São Paulo, não no relógio do aparelho
    const partes = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date());
    const dia = DIAS_EN.indexOf(partes.find(p => p.type === 'weekday').value);
    const hora = Number(partes.find(p => p.type === 'hour').value);

    const aberto = dias.includes(dia) && hora >= abre && hora < fecha;
    let texto = 'Aberto agora';

    if (!aberto) {
      if (dias.includes(dia) && hora < abre) {
        texto = `Abre hoje às ${abre}h`;
      } else {
        // Procura o próximo dia de funcionamento
        let falta = 1;
        while (!dias.includes((dia + falta) % 7)) falta++;
        texto = falta === 1 ? `Abre amanhã às ${abre}h` : `Abre ${DIAS_PT[(dia + falta) % 7]} às ${abre}h`;
      }
    }

    selo.textContent = texto;
    selo.dataset.aberto = String(aberto);
  };

  atualizar();
  setInterval(atualizar, 60000);
}

/* ==========================================================================
   10. INICIALIZAÇÃO
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  renderCardapio();
  initBusca();
  initChipAtivo();
  initStatusLoja();
  initSlider();
  initMenu();
  initCarrinho();
  initModais();
  initCookies();
  initMapa();
});