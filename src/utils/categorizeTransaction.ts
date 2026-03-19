// ─── Public Types ─────────────────────────────────────────────────────────────

export type TransactionCategory =
  | "iFood"
  | "Uber"
  | "Alimentação"
  | "Restaurante"
  | "Transporte"
  | "Compras Online"
  | "Outros";

export interface TransactionClassification {
  /** Nome limpo do estabelecimento */
  merchant: string;
  /** Categoria amigável para o usuário */
  category: TransactionCategory;
  /** Confiança de 0 a 1 (0 = fallback, 0.97 = plataforma intermediária) */
  confidence: number;
  /** Motivo textual da classificação */
  reason: string;
  /** Padrões que geraram o match */
  matches: string[];
}

// ─── Internal Types ───────────────────────────────────────────────────────────

type BrandMap = ReadonlyArray<readonly [RegExp, string]>;

interface CategoryRule {
  readonly category: TransactionCategory;
  /** Menor número = maior prioridade */
  readonly priority: number;
  readonly confidence: number;
  readonly patterns: ReadonlyArray<string | RegExp>;
  readonly merchantExtractor: (normalized: string) => string;
}

// ─── Text Normalization ───────────────────────────────────────────────────────

/**
 * Normaliza a descrição: remove acentos, converte para maiúsculas,
 * remove caracteres especiais (exceto `*`, usado pelo iFood) e colapsa espaços.
 */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^\w\s*]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// ─── Merchant Cleaning ────────────────────────────────────────────────────────

/**
 * Prefixos genéricos que descrevem a categoria do estabelecimento,
 * mas não fazem parte do nome da marca.
 * A ordem importa: prefixos mais longos devem vir antes dos mais curtos.
 */
const NOISE_PREFIXES: readonly string[] = [
  "HIPERMERCADO",
  "SUPERMERCADO",
  "SUPER MERCADO",
  "ATACADAO",
  "ATACADO",
  "SACOLAO",
  "HORTIFRUTI",
  "MERCADO",
];

const TRAILING_NUMBERS_RE = /(\s+\d{3,})+\s*$/;

const CITY_NOISE_RE = new RegExp(
  "\\s+(" +
    [
      "SAO PAULO",
      "RIO DE JANEIRO",
      "BELO HORIZONTE",
      "PORTO ALEGRE",
      "BRASILIA",
      "SALVADOR",
      "FORTALEZA",
      "RECIFE",
      "CURITIBA",
      "MANAUS",
      "GOIANIA",
      "CAMPINAS",
      "NATAL",
      "MACEIO",
      "FLORIANOPOLIS",
      "VITORIA",
      "JOAO PESSOA",
      "CAMPO GRANDE",
    ].join("|") +
    ")\\s*$",
);

const STATE_ABBR_RE = /\s+[A-Z]{2}$/;

const LOWER_WORDS = new Set([
  "DE",
  "DA",
  "DO",
  "DAS",
  "DOS",
  "E",
  "A",
  "O",
  "EM",
  "NO",
  "NA",
  "COM",
]);

function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .split(" ")
    .map((word, i) =>
      i === 0 || !LOWER_WORDS.has(word.toUpperCase())
        ? word.charAt(0).toUpperCase() + word.slice(1)
        : word,
    )
    .join(" ");
}

/**
 * Remove prefixos genéricos de categoria, códigos de loja e ruídos de cidade/estado.
 * Retorna o nome em Title Case.
 */
function cleanMerchant(normalized: string): string {
  let m = normalized;

  for (const prefix of NOISE_PREFIXES) {
    if (m.startsWith(prefix + " ")) {
      m = m.slice(prefix.length).trim();
      break;
    }
  }

  m = m.replace(TRAILING_NUMBERS_RE, "").trim();
  m = m.replace(CITY_NOISE_RE, "").trim();
  m = m.replace(STATE_ABBR_RE, "").trim();
  m = m
    .replace(/\s*\*\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return toTitleCase(m || normalized);
}

function extractKnownBrand(text: string, brands: BrandMap): string {
  for (const [pattern, name] of brands) {
    if (pattern.test(text)) return name;
  }
  return cleanMerchant(text);
}

// ─── Brand Maps ───────────────────────────────────────────────────────────────

const ONLINE_BRANDS: BrandMap = [
  [/\bAMAZON\b|\bAMZN\b/, "Amazon"],
  [/MERCADO\s*LIVRE|MERCADOLIVRE|\bMLB\b/, "Mercado Livre"],
  [/\bSHOPEE\b/, "Shopee"],
  [/\bALIEXPRESS\b/, "AliExpress"],
  [/\bMAGALU\b|MAGAZINE\s*LUIZA/, "Magalu"],
  [/\bAMERICANAS\b/, "Americanas"],
  [/\bSUBMARINO\b/, "Submarino"],
  [/\bNETSHOES\b/, "Netshoes"],
  [/\bDAFITI\b/, "Dafiti"],
  [/\bCENTAURO\b/, "Centauro"],
  [/CASAS\s*BAHIA/, "Casas Bahia"],
];

const SUPERMARKET_BRANDS: BrandMap = [
  [/\bEXTRA\b/, "Extra"],
  [/PAO\s*DE\s*ACUCAR|GPA\b/, "Pão de Açúcar"],
  [/\bCARREFOUR\b/, "Carrefour"],
  [/\bATACADAO\b/, "Atacadão"],
  [/\bASSAI\b/, "Assaí"],
  [/\bDIA\b/, "Dia"],
  [/SAMS?\s*CLUB/, "Sam's Club"],
  [/\bWALMART\b/, "Walmart"],
  [/\bZAFFARI\b/, "Zaffari"],
  [/\bCONDOR\b/, "Condor"],
  [/\bHIROTA\b/, "Hirota"],
  [/\bBIG\b/, "Big"],
];

const RESTAURANT_BRANDS: BrandMap = [
  [/\bMCDONALDS?\b/, "McDonald's"],
  [/BURGER\s*KING/, "Burger King"],
  [/\bSUBWAY\b/, "Subway"],
  [/\bBOBS?\b/, "Bob's"],
  [/\bKFC\b/, "KFC"],
  [/\bGIRAFFAS\b/, "Giraffas"],
  [/DOMINOS?/, "Domino's"],
  [/PIZZA\s*HUT/, "Pizza Hut"],
  [/\bHABIBS?\b/, "Habib's"],
  [/\bOUTBACK\b/, "Outback"],
  [/FRANGO\s*ASSADO/, "Frango Assado"],
];

const FUEL_BRANDS: BrandMap = [
  [/\bIPIRANGA\b/, "Ipiranga"],
  [/\bSHELL\b/, "Shell"],
  [/\bPETROBRAS\b|BR\s*DISTRIBUIDORA/, "Petrobras"],
  [/\bALE\b/, "Ale"],
  [/\bRAIZEN\b/, "Raízen"],
  [/\bTEXACO\b/, "Texaco"],
];

/** Mapa unificado para identificar marcas dentro de transações intermediadas (ex: iFood). */
const ALL_BRANDS: BrandMap = [
  ...RESTAURANT_BRANDS,
  ...SUPERMARKET_BRANDS,
  ...ONLINE_BRANDS,
  ...FUEL_BRANDS,
];

// ─── Category Rules ───────────────────────────────────────────────────────────
//
// Regras avaliadas em ordem de prioridade (menor número = maior prioridade).
// A primeira regra com match determina a categoria e o merchant.

export const CATEGORY_RULES: readonly CategoryRule[] = [
  // ── 1. iFood (plataforma intermediária) ──────────────────────────────────
  // Deve ter prioridade máxima: qualquer pedido via iFood é categorizado como
  // "iFood" independente do estabelecimento final.
  {
    category: "iFood",
    priority: 1,
    confidence: 0.97,
    patterns: [/^IFOOD/, /^IFD\b/, /^IFOODSHOP/],
    merchantExtractor: (n) => {
      const m = n.match(/\*\s*(.+)/);
      const raw = m ? m[1].trim() : n;
      return extractKnownBrand(raw, ALL_BRANDS);
    },
  },

  // ── 2. Uber / aplicativos de corrida ─────────────────────────────────────
  // UBER EATS é intencionalmente categorizado como "Uber" (corrida/entrega
  // por app). Ajuste para 'iFood' se desejar tratar separadamente.
  {
    category: "Uber",
    priority: 2,
    confidence: 0.97,
    patterns: [/^UBER\b/, /^99APP\b/, /^99\s*\*/, /\b99\s+TAXI\b/],
    merchantExtractor: (n) => (/^99/.test(n) ? "99" : "Uber"),
  },

  // ── 3. Compras Online (marcas conhecidas) ────────────────────────────────
  {
    category: "Compras Online",
    priority: 3,
    confidence: 0.93,
    patterns: [
      /\bAMAZON\b/,
      /\bAMZN\b/,
      /MERCADO\s*LIVRE|MERCADOLIVRE|\bMLB\b/,
      /\bSHOPEE\b/,
      /\bALIEXPRESS\b/,
      /\bMAGALU\b/,
      /MAGAZINE\s*LUIZA/,
      /\bAMERICANAS\b/,
      /\bSUBMARINO\b/,
      /\bNETSHOES\b/,
      /\bDAFITI\b/,
      /\bCENTAURO\b/,
      /CASAS\s*BAHIA/,
    ],
    merchantExtractor: (n) => extractKnownBrand(n, ONLINE_BRANDS),
  },

  // ── 4. Alimentação (redes de supermercado conhecidas) ────────────────────
  {
    category: "Alimentação",
    priority: 4,
    confidence: 0.92,
    patterns: [
      /\bEXTRA\b/,
      /PAO\s*DE\s*ACUCAR|GPA\b/,
      /\bCARREFOUR\b/,
      /\bATACADAO\b/,
      /\bASSAI\b/,
      /SAMS?\s*CLUB/,
      /\bWALMART\b/,
      /\bZAFFARI\b/,
      /\bCONDOR\b/,
      /\bHIROTA\b/,
      /\bBIG\b/,
    ],
    merchantExtractor: (n) => extractKnownBrand(n, SUPERMARKET_BRANDS),
  },

  // ── 5. Restaurante (redes de fast-food / restaurantes conhecidos) ─────────
  {
    category: "Restaurante",
    priority: 5,
    confidence: 0.91,
    patterns: [
      /\bMCDONALDS?\b/,
      /BURGER\s*KING/,
      /\bSUBWAY\b/,
      /\bBOBS?\b/,
      /\bKFC\b/,
      /\bGIRAFFAS\b/,
      /DOMINOS?/,
      /PIZZA\s*HUT/,
      /\bHABIBS?\b/,
      /\bOUTBACK\b/,
    ],
    merchantExtractor: (n) => extractKnownBrand(n, RESTAURANT_BRANDS),
  },

  // ── 6. Transporte (redes de postos conhecidas) ───────────────────────────
  {
    category: "Transporte",
    priority: 6,
    confidence: 0.91,
    patterns: [
      /\bIPIRANGA\b/,
      /\bSHELL\b/,
      /\bPETROBRAS\b/,
      /BR\s*DISTRIBUIDORA/,
      /\bALE\b/,
      /\bRAIZEN\b/,
      /\bTEXACO\b/,
    ],
    merchantExtractor: (n) => extractKnownBrand(n, FUEL_BRANDS),
  },

  // ── 7. Alimentação (palavras-chave genéricas) ────────────────────────────
  {
    category: "Alimentação",
    priority: 7,
    confidence: 0.78,
    patterns: [
      "SUPERMERCADO",
      "HIPERMERCADO",
      "SUPER MERCADO",
      "MERCADO",
      "ATACADAO",
      "ATACADO",
      "HORTIFRUTI",
      "FEIRA",
      "SACOLAO",
    ],
    merchantExtractor: cleanMerchant,
  },

  // ── 8. Restaurante (palavras-chave genéricas) ────────────────────────────
  {
    category: "Restaurante",
    priority: 8,
    confidence: 0.75,
    patterns: [
      "RESTAURANTE",
      "BISTRO",
      "LANCHONETE",
      "HAMBURGUERIA",
      "PIZZARIA",
      "SUSHI",
      "PADARIA",
      "CAFETERIA",
      /\bCAFE\b/,
      /\bBAR\b/,
    ],
    merchantExtractor: cleanMerchant,
  },

  // ── 9. Transporte (palavras-chave genéricas) ─────────────────────────────
  {
    category: "Transporte",
    priority: 9,
    confidence: 0.76,
    patterns: ["POSTO", "COMBUSTIVEL", "GASOLINA", "ETANOL", "ABASTEC"],
    merchantExtractor: cleanMerchant,
  },
];

// ─── Pattern Matching ─────────────────────────────────────────────────────────

function matchesAny(text: string, patterns: ReadonlyArray<string | RegExp>): string[] {
  const hits: string[] = [];
  for (const p of patterns) {
    if (typeof p === "string") {
      if (text.includes(p)) hits.push(p);
    } else {
      const m = text.match(p);
      if (m) hits.push(m[0]);
    }
  }
  return hits;
}

// ─── Main Function ────────────────────────────────────────────────────────────

/**
 * Categoriza um lançamento de fatura de cartão de crédito a partir da
 * descrição bruta retornada pela operadora.
 *
 * @example
 * categorizeTransaction('IFOOD *BURGER KING SAO PAULO')
 * // → { merchant: 'Burger King', category: 'iFood', confidence: 0.97, … }
 *
 * categorizeTransaction('99APP *RIDES')
 * // → { merchant: '99', category: 'Uber', confidence: 0.97, … }
 *
 * categorizeTransaction('SUPERMERCADO EXTRA 1234')
 * // → { merchant: 'Extra', category: 'Alimentação', confidence: 0.92, … }
 */
export function categorizeTransaction(description: string): TransactionClassification {
  if (!description?.trim()) {
    return {
      merchant: "",
      category: "Outros",
      confidence: 0,
      reason: "Descrição vazia",
      matches: [],
    };
  }

  const normalized = normalize(description);

  for (const rule of CATEGORY_RULES) {
    const hits = matchesAny(normalized, rule.patterns);
    if (hits.length === 0) continue;

    return {
      merchant: rule.merchantExtractor(normalized),
      category: rule.category,
      confidence: rule.confidence,
      reason: `Padrão "${hits[0]}" correspondeu à categoria "${rule.category}"`,
      matches: hits,
    };
  }

  return {
    merchant: cleanMerchant(normalized),
    category: "Outros",
    confidence: 0.3,
    reason: "Nenhum padrão reconhecido",
    matches: [],
  };
}
