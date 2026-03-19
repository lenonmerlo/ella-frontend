import { describe, expect, it } from "vitest";
import { categorizeTransaction } from "../utils/categorizeTransaction";

// ─── Exemplos do enunciado ────────────────────────────────────────────────────

describe("categorizeTransaction – exemplos do enunciado", () => {
  it("IFOOD *BURGER KING SAO PAULO → iFood / Burger King", () => {
    const r = categorizeTransaction("IFOOD *BURGER KING SAO PAULO");
    expect(r.category).toBe("iFood");
    expect(r.merchant).toBe("Burger King");
  });

  it("IFOOD *MCDONALDS → iFood / McDonald's", () => {
    const r = categorizeTransaction("IFOOD *MCDONALDS");
    expect(r.category).toBe("iFood");
    expect(r.merchant).toBe("McDonald's");
  });

  it("SUPERMERCADO EXTRA 1234 → Alimentação / Extra", () => {
    const r = categorizeTransaction("SUPERMERCADO EXTRA 1234");
    expect(r.category).toBe("Alimentação");
    expect(r.merchant).toBe("Extra");
  });

  it("AMAZON.COM.BR → Compras Online / Amazon", () => {
    const r = categorizeTransaction("AMAZON.COM.BR");
    expect(r.category).toBe("Compras Online");
    expect(r.merchant).toBe("Amazon");
  });

  it("PADARIA SAO JOSE → Restaurante", () => {
    const r = categorizeTransaction("PADARIA SAO JOSE");
    expect(r.category).toBe("Restaurante");
    expect(r.merchant).toBe("Padaria Sao Jose");
  });

  it("UBER TRIP SAO PAULO → Uber / Uber", () => {
    const r = categorizeTransaction("UBER TRIP SAO PAULO");
    expect(r.category).toBe("Uber");
    expect(r.merchant).toBe("Uber");
  });

  it("99APP *RIDES → Uber / 99", () => {
    const r = categorizeTransaction("99APP *RIDES");
    expect(r.category).toBe("Uber");
    expect(r.merchant).toBe("99");
  });

  it("POSTO IPIRANGA 4567 → Transporte / Ipiranga", () => {
    const r = categorizeTransaction("POSTO IPIRANGA 4567");
    expect(r.category).toBe("Transporte");
    expect(r.merchant).toBe("Ipiranga");
  });
});

// ─── iFood ───────────────────────────────────────────────────────────────────

describe("iFood", () => {
  it("IFD *PIZZA NOVA → iFood (alias curto)", () => {
    const r = categorizeTransaction("IFD *PIZZA NOVA");
    expect(r.category).toBe("iFood");
  });

  it("IFOOD *SUBWAY → iFood / Subway", () => {
    const r = categorizeTransaction("IFOOD *SUBWAY");
    expect(r.category).toBe("iFood");
    expect(r.merchant).toBe("Subway");
  });

  it("IFOOD *RESTAURANTE DESCONHECIDO → iFood (fallback de merchant)", () => {
    const r = categorizeTransaction("IFOOD *RESTAURANTE DESCONHECIDO");
    expect(r.category).toBe("iFood");
    expect(r.merchant).toBeTruthy();
  });
});

// ─── Uber / corridas ──────────────────────────────────────────────────────────

describe("Uber / corridas", () => {
  it("UBER* VIAGEM RJ → Uber", () => {
    const r = categorizeTransaction("UBER* VIAGEM RJ");
    expect(r.category).toBe("Uber");
    expect(r.merchant).toBe("Uber");
  });

  it("99* CORRIDA → Uber / 99 (padrão 99*)", () => {
    const r = categorizeTransaction("99 *CORRIDA SP");
    expect(r.category).toBe("Uber");
    expect(r.merchant).toBe("99");
  });
});

// ─── Alimentação ─────────────────────────────────────────────────────────────

describe("Alimentação", () => {
  it("CARREFOUR BAIRRO SP → Alimentação / Carrefour", () => {
    const r = categorizeTransaction("CARREFOUR BAIRRO SP");
    expect(r.category).toBe("Alimentação");
    expect(r.merchant).toBe("Carrefour");
  });

  it("PAO DE ACUCAR EXPRESS → Alimentação / Pão de Açúcar", () => {
    const r = categorizeTransaction("PAO DE ACUCAR EXPRESS");
    expect(r.category).toBe("Alimentação");
    expect(r.merchant).toBe("Pão de Açúcar");
  });

  it("HORTIFRUTI NATURAL → Alimentação (palavra-chave)", () => {
    const r = categorizeTransaction("HORTIFRUTI NATURAL");
    expect(r.category).toBe("Alimentação");
  });

  it("MERCADO DA VILA 999 → Alimentação (palavra-chave genérica)", () => {
    const r = categorizeTransaction("MERCADO DA VILA 999");
    expect(r.category).toBe("Alimentação");
  });

  it("mantém Alimentação mesmo com número de loja ruído", () => {
    const r = categorizeTransaction("ATACADAO SAO PAULO 2358");
    expect(r.category).toBe("Alimentação");
    expect(r.merchant).toBe("Atacadão");
  });
});

// ─── Restaurante ─────────────────────────────────────────────────────────────

describe("Restaurante", () => {
  it("BURGER KING 1234 → Restaurante / Burger King", () => {
    const r = categorizeTransaction("BURGER KING 1234");
    expect(r.category).toBe("Restaurante");
    expect(r.merchant).toBe("Burger King");
  });

  it("LANCHONETE DA MARIA → Restaurante (palavra-chave)", () => {
    const r = categorizeTransaction("LANCHONETE DA MARIA");
    expect(r.category).toBe("Restaurante");
  });

  it("SUSHI YASUDA → Restaurante (palavra-chave)", () => {
    const r = categorizeTransaction("SUSHI YASUDA");
    expect(r.category).toBe("Restaurante");
  });

  it("BAR DO ZECA → Restaurante (palavra BAR)", () => {
    const r = categorizeTransaction("BAR DO ZECA");
    expect(r.category).toBe("Restaurante");
  });
});

// ─── Transporte ───────────────────────────────────────────────────────────────

describe("Transporte", () => {
  it("SHELL SELECT 123 → Transporte / Shell", () => {
    const r = categorizeTransaction("SHELL SELECT 123");
    expect(r.category).toBe("Transporte");
    expect(r.merchant).toBe("Shell");
  });

  it("POSTO BELA VISTA 987 → Transporte (palavra-chave genérica)", () => {
    const r = categorizeTransaction("POSTO BELA VISTA 987");
    expect(r.category).toBe("Transporte");
    expect(r.merchant).toBe("Posto Bela Vista");
  });

  it("GASOLINA CENTRAL → Transporte (palavra-chave)", () => {
    const r = categorizeTransaction("GASOLINA CENTRAL");
    expect(r.category).toBe("Transporte");
  });
});

// ─── Compras Online ───────────────────────────────────────────────────────────

describe("Compras Online", () => {
  it("MERCADOLIVRE *VENDEDOR → Compras Online / Mercado Livre", () => {
    const r = categorizeTransaction("MERCADOLIVRE *VENDEDOR");
    expect(r.category).toBe("Compras Online");
    expect(r.merchant).toBe("Mercado Livre");
  });

  it("SHOPEE PAGAMENTOS → Compras Online / Shopee", () => {
    const r = categorizeTransaction("SHOPEE PAGAMENTOS");
    expect(r.category).toBe("Compras Online");
    expect(r.merchant).toBe("Shopee");
  });

  it("MAGALU MARKETPLACE → Compras Online / Magalu", () => {
    const r = categorizeTransaction("MAGALU MARKETPLACE");
    expect(r.category).toBe("Compras Online");
    expect(r.merchant).toBe("Magalu");
  });

  it("ALIEXPRESS *STORE → Compras Online / AliExpress", () => {
    const r = categorizeTransaction("ALIEXPRESS *STORE");
    expect(r.category).toBe("Compras Online");
    expect(r.merchant).toBe("AliExpress");
  });
});

// ─── Outros (fallback) ────────────────────────────────────────────────────────

describe("Outros – fallback", () => {
  it("descrição completamente desconhecida → Outros", () => {
    const r = categorizeTransaction("CLINICA MEDICA JOAO");
    expect(r.category).toBe("Outros");
  });

  it("string vazia → Outros com confiança 0", () => {
    const r = categorizeTransaction("");
    expect(r.category).toBe("Outros");
    expect(r.confidence).toBe(0);
    expect(r.merchant).toBe("");
  });

  it("apenas espaços → Outros com confiança 0", () => {
    const r = categorizeTransaction("   ");
    expect(r.category).toBe("Outros");
    expect(r.confidence).toBe(0);
  });
});

// ─── Prioridade de categorias ─────────────────────────────────────────────────

describe("Prioridade entre categorias", () => {
  it("iFood sobrepõe restaurante mesmo sendo conhecido (Burger King via iFood)", () => {
    expect(categorizeTransaction("IFOOD *BURGER KING").category).toBe("iFood");
  });

  it("iFood sobrepõe supermercado (EXTRA via iFood)", () => {
    expect(categorizeTransaction("IFOOD *EXTRA SUPERMERCADO").category).toBe("iFood");
  });

  it('Compras Online tem prioridade sobre palavra "MERCADO" genérica', () => {
    expect(categorizeTransaction("MERCADO LIVRE PAGAMENTOS").category).toBe("Compras Online");
  });

  it("marca supermercado conhecida tem prioridade sobre palavra-chave genérica", () => {
    const byBrand = categorizeTransaction("CARREFOUR 0001").confidence;
    const byKeyword = categorizeTransaction("SUPERMERCADO DESCONHECIDO").confidence;
    expect(byBrand).toBeGreaterThan(byKeyword);
  });
});

// ─── Confiança ────────────────────────────────────────────────────────────────

describe("Score de confiança", () => {
  it("plataforma intermediária (iFood/Uber) tem confiança ≥ 0.95", () => {
    expect(categorizeTransaction("IFOOD *TESTE").confidence).toBeGreaterThanOrEqual(0.95);
    expect(categorizeTransaction("UBER TRIP").confidence).toBeGreaterThanOrEqual(0.95);
  });

  it("marca conhecida tem confiança ≥ 0.90", () => {
    expect(categorizeTransaction("AMAZON PRIME").confidence).toBeGreaterThanOrEqual(0.9);
    expect(categorizeTransaction("CARREFOUR 1234").confidence).toBeGreaterThanOrEqual(0.9);
  });

  it("palavra-chave genérica tem confiança < marca conhecida", () => {
    const brand = categorizeTransaction("CARREFOUR 1234").confidence;
    const keyword = categorizeTransaction("SUPERMERCADO DESCONHECIDO").confidence;
    expect(brand).toBeGreaterThan(keyword);
  });

  it("fallback tem confiança < 0.5", () => {
    expect(categorizeTransaction("XYZ SERVICOS INDEFINIDOS 999").confidence).toBeLessThan(0.5);
  });
});

// ─── Estrutura do retorno ─────────────────────────────────────────────────────

describe("Estrutura do retorno", () => {
  it("sempre retorna todos os campos obrigatórios", () => {
    const r = categorizeTransaction("UBER TRIP");
    expect(r).toHaveProperty("merchant");
    expect(r).toHaveProperty("category");
    expect(r).toHaveProperty("confidence");
    expect(r).toHaveProperty("reason");
    expect(r).toHaveProperty("matches");
    expect(Array.isArray(r.matches)).toBe(true);
  });

  it("matches contém pelo menos um elemento quando há categorização", () => {
    const r = categorizeTransaction("IFOOD *TESTE");
    expect(r.matches.length).toBeGreaterThan(0);
  });

  it("reason é uma string não-vazia", () => {
    const r = categorizeTransaction("PADARIA DO CENTRO");
    expect(typeof r.reason).toBe("string");
    expect(r.reason.length).toBeGreaterThan(0);
  });

  it("confidence está entre 0 e 1", () => {
    const cases = [
      "IFOOD *TESTE",
      "UBER TRIP",
      "AMAZON.COM.BR",
      "SUPERMERCADO EXTRA",
      "CLINICA MEDICA",
      "",
    ];
    for (const desc of cases) {
      const { confidence } = categorizeTransaction(desc);
      expect(confidence).toBeGreaterThanOrEqual(0);
      expect(confidence).toBeLessThanOrEqual(1);
    }
  });
});

// ─── Normalização de texto ────────────────────────────────────────────────────

describe("Normalização de texto", () => {
  it("aceita descrições em minúsculas", () => {
    expect(categorizeTransaction("ifood *burguer king").category).toBe("iFood");
  });

  it("aceita descrições com acentos", () => {
    expect(categorizeTransaction("PADARIA SÃO JOSÉ").category).toBe("Restaurante");
  });

  it("normaliza pontuação em domínios (.com.br)", () => {
    expect(categorizeTransaction("AMAZON.COM.BR").category).toBe("Compras Online");
  });

  it("ignora espaços extras", () => {
    expect(categorizeTransaction("  UBER   TRIP  ").category).toBe("Uber");
  });
});
