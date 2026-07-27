/**
 * Interface para os dados da cotação do SOL em USD e BRL
 */
export interface SolPriceData {
  usd: number;
  brl: number;
  usd24hChange: number;
  lastUpdated: string;
}

/**
 * Interface para os dados de uma transação no histórico
 */
export interface TxHistoryItem {
  signature: string;
  slot: number;
  err: any;
  blockTime: number | null;
  confirmationStatus?: string;
}
