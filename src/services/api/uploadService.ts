import {
  CaptureSummaryLocal,
  DashboardDataLocal,
  DashboardInsightLocal,
  DashboardSummaryLocal,
  DashboardTransactionLocal,
  TripSuggestionLocal,
} from "../../lib/dashboard";
import { http } from "../../lib/http";

export async function uploadInvoice(file: File, password?: string): Promise<DashboardDataLocal> {
  const formData = new FormData();
  formData.append("file", file);
  if (password) {
    formData.append("password", password);
  }

  const response = await http.post<any>("/invoices/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 120_000,
  });

  const raw = response.data?.data ?? response.data;
  if (!raw) throw new Error("Resposta vazia do upload de fatura");

  const summary: DashboardSummaryLocal = {
    balance: Number(raw.summary?.balance ?? 0),
    totalIncome: Number(raw.summary?.totalIncome ?? 0),
    totalExpenses: Number(raw.summary?.totalExpenses ?? 0),
    savingsRate: Number(raw.summary?.savingsRate ?? 0),
  };

  const transactions: DashboardTransactionLocal[] = Array.isArray(raw.transactions)
    ? raw.transactions.map((t: any, idx: number) => ({
        id: idx + 1,
        description: String(t.description ?? ""),
        amount: Number(t.amount ?? 0),
        category: String(t.category ?? ""),
        date: String(t.purchaseDate ?? t.transactionDate ?? t.date ?? ""),
        type: String(t.type ?? "EXPENSE").toUpperCase() === "INCOME" ? "INCOME" : "EXPENSE",
      }))
    : [];

  const insights: DashboardInsightLocal[] = Array.isArray(raw.insights)
    ? raw.insights.map((i: any, idx: number) => ({
        id: Number(i.id ?? idx + 1),
        title: String(i.title ?? ""),
        description: String(i.description ?? ""),
        type: String(i.type ?? "TIP"),
        priority: ["HIGH", "MEDIUM", "LOW"].includes(String(i.priority))
          ? (i.priority as "HIGH" | "MEDIUM" | "LOW")
          : "LOW",
      }))
    : [];

  const startDate = raw.startDate ? String(raw.startDate) : undefined;
  const dueDateFromAnyTx = Array.isArray(raw.transactions)
    ? raw.transactions
        .map((t: any) => t?.dueDate ?? t?.invoiceDueDate)
        .find((d: any) => d != null && String(d).trim() !== "")
    : undefined;

  const endDate = dueDateFromAnyTx
    ? String(dueDateFromAnyTx)
    : raw.endDate
      ? String(raw.endDate)
      : undefined;

  const tripSuggestion: TripSuggestionLocal | undefined = raw.tripSuggestion
    ? {
        tripId: String(raw.tripSuggestion.tripId),
        startDate: String(raw.tripSuggestion.startDate),
        endDate: String(raw.tripSuggestion.endDate),
        transactionIds: Array.isArray(raw.tripSuggestion.transactionIds)
          ? raw.tripSuggestion.transactionIds.map((x: any) => String(x))
          : [],
        message: raw.tripSuggestion.message ? String(raw.tripSuggestion.message) : undefined,
      }
    : undefined;

  const captureSummary: CaptureSummaryLocal | undefined = raw.captureSummary
    ? {
        invoiceAmount:
          raw.captureSummary.invoiceAmount != null ? Number(raw.captureSummary.invoiceAmount) : undefined,
        capturedAmount:
          raw.captureSummary.capturedAmount != null
            ? Number(raw.captureSummary.capturedAmount)
            : undefined,
        differenceAmount:
          raw.captureSummary.differenceAmount != null
            ? Number(raw.captureSummary.differenceAmount)
            : undefined,
        coveragePercent:
          raw.captureSummary.coveragePercent != null
            ? Number(raw.captureSummary.coveragePercent)
            : undefined,
        previousBalance:
          raw.captureSummary.previousBalance != null
            ? Number(raw.captureSummary.previousBalance)
            : undefined,
        creditsPayments:
          raw.captureSummary.creditsPayments != null
            ? Number(raw.captureSummary.creditsPayments)
            : undefined,
        purchasesDebits:
          raw.captureSummary.purchasesDebits != null
            ? Number(raw.captureSummary.purchasesDebits)
            : undefined,
        previousOutstandingAmount:
          raw.captureSummary.previousOutstandingAmount != null
            ? Number(raw.captureSummary.previousOutstandingAmount)
            : undefined,
        periodDifferenceAmount:
          raw.captureSummary.periodDifferenceAmount != null
            ? Number(raw.captureSummary.periodDifferenceAmount)
            : undefined,
        periodCoveragePercent:
          raw.captureSummary.periodCoveragePercent != null
            ? Number(raw.captureSummary.periodCoveragePercent)
            : undefined,
        periodMatch:
          raw.captureSummary.periodMatch != null
            ? Boolean(raw.captureSummary.periodMatch)
            : undefined,
        modalRecommended:
          raw.captureSummary.modalRecommended != null
            ? Boolean(raw.captureSummary.modalRecommended)
            : undefined,
      }
    : undefined;

  const unmatchedTransactions: string[] = Array.isArray(raw.unmatchedTransactions)
    ? raw.unmatchedTransactions
        .map((item: any) => {
          if (item == null) return "";
          if (typeof item === "string") return item;
          if (typeof item?.line === "string" && typeof item?.reason === "string") {
            return `${item.line} [${item.reason}]`;
          }
          if (typeof item?.line === "string") return item.line;
          return "";
        })
        .filter((item: string) => item.trim() !== "")
    : [];

  return {
    summary,
    transactions,
    insights,
    startDate,
    endDate,
    tripSuggestion,
    captureSummary,
    unmatchedTransactions,
  };
}
