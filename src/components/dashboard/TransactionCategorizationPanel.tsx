import { useMemo, useState } from "react";
import { categorizeTransaction } from "../../utils/categorizeTransaction";

const EXAMPLES = [
  "IFOOD *BURGER KING SAO PAULO",
  "IFOOD *MCDONALDS",
  "SUPERMERCADO EXTRA 1234",
  "AMAZON.COM.BR",
  "PADARIA SAO JOSE",
  "UBER TRIP SAO PAULO",
  "99APP *RIDES",
  "POSTO IPIRANGA 4567",
];

export function TransactionCategorizationPanel() {
  const [description, setDescription] = useState(EXAMPLES[0]);

  const result = useMemo(() => categorizeTransaction(description), [description]);

  return (
    <section className="bg-ella-card space-y-4 rounded-lg p-6 shadow-sm">
      <header>
        <h2 className="text-ella-navy text-lg font-semibold">Categorização automática</h2>
        <p className="text-ella-subtile text-sm">
          Simule como o ELLA limpa o merchant e define a categoria da transação.
        </p>
      </header>

      <div className="space-y-2">
        <label htmlFor="tx-description" className="text-ella-navy text-sm font-medium">
          Descrição da fatura
        </label>
        <textarea
          id="tx-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="border-ella-muted focus:ring-ella-brand w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2"
          placeholder="Ex.: IFOOD *BURGER KING SAO PAULO"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => setDescription(example)}
            className="border-ella-muted text-ella-navy hover:bg-ella-background rounded-full border px-3 py-1 text-xs"
          >
            {example}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="bg-ella-background/50 rounded-lg p-4">
          <p className="text-ella-subtile text-xs uppercase">Merchant</p>
          <p className="text-ella-navy mt-1 text-base font-semibold">{result.merchant || "-"}</p>
        </div>
        <div className="bg-ella-background/50 rounded-lg p-4">
          <p className="text-ella-subtile text-xs uppercase">Categoria</p>
          <p className="text-ella-navy mt-1 text-base font-semibold">{result.category}</p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="bg-ella-background/50 rounded-lg p-4">
          <p className="text-ella-subtile text-xs uppercase">Confiança</p>
          <p className="text-ella-navy mt-1 text-base font-semibold">
            {(result.confidence * 100).toFixed(0)}%
          </p>
        </div>
        <div className="bg-ella-background/50 rounded-lg p-4">
          <p className="text-ella-subtile text-xs uppercase">Matches</p>
          <p className="text-ella-navy mt-1 text-sm font-medium">
            {result.matches.length ? result.matches.join(", ") : "Nenhum"}
          </p>
        </div>
      </div>

      <div className="bg-ella-background/50 rounded-lg p-4">
        <p className="text-ella-subtile text-xs uppercase">Motivo</p>
        <p className="text-ella-navy mt-1 text-sm">{result.reason}</p>
      </div>
    </section>
  );
}
