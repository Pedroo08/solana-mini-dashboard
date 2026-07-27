'use client';

import { TxHistoryItem } from './types';

interface TxHistoryCardProps {
  transactions: TxHistoryItem[];
  txLoading: boolean;
  copiedSig: string | null;
  onCopySignature: (sig: string) => void;
}

/**
 * Formata um timestamp de bloco Unix para string legível (hh:mm:ss)
 */
function formatBlockTime(blockTime: number | null): string {
  if (!blockTime) return 'Horário N/A';
  const date = new Date(blockTime * 1000);
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

/**
 * Encurta uma string de endereço ou assinatura para exibição elegante (ex: 5Kj9...3aX9)
 */
function truncateHash(hash: string, startChars = 6, endChars = 6): string {
  if (!hash) return '';
  if (hash.length <= startChars + endChars) return hash;
  return `${hash.slice(0, startChars)}...${hash.slice(-endChars)}`;
}

export default function TxHistoryCard({
  transactions,
  txLoading,
  copiedSig,
  onCopySignature
}: TxHistoryCardProps) {
  return (
    <aside className="lg:col-span-4 space-y-6">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl min-h-[420px] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Histórico Recente</span>
          </h2>
          <span className="text-[10px] text-gray-500 font-mono">Últimas 5 txs</span>
        </div>

        {/* Estado Carregando Histórico */}
        {txLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-gray-400">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs">Buscando transações...</p>
          </div>
        ) : transactions.length > 0 ? (
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px] pr-1">
            {transactions.map((tx) => (
              <div 
                key={tx.signature}
                className="bg-gray-950 border border-gray-800 hover:border-gray-700 p-3.5 rounded-xl transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 rounded-full ${tx.err ? 'bg-red-400' : 'bg-emerald-400'}`}></span>
                    <span className="text-xs font-mono font-medium text-gray-300">
                      {truncateHash(tx.signature, 6, 6)}
                    </span>
                  </div>
                  <span className="text-[10px] text-gray-500 font-mono">
                    Slot #{tx.slot}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1 border-t border-gray-900">
                  <span>{formatBlockTime(tx.blockTime)}</span>
                  
                  <div className="flex items-center space-x-2">
                    {/* Botão Copiar Assinatura */}
                    <button
                      type="button"
                      onClick={() => onCopySignature(tx.signature)}
                      className="text-gray-400 hover:text-purple-400 transition-colors p-1 cursor-pointer"
                      title="Copiar assinatura da transação"
                    >
                      {copiedSig === tx.signature ? (
                        <span className="text-emerald-400 text-[10px] font-semibold">Copiado!</span>
                      ) : (
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      )}
                    </button>

                    {/* Link Explorer */}
                    <a
                      href={`https://explorer.solana.com/tx/${tx.signature}?cluster=devnet`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-400 hover:text-purple-300 font-medium inline-flex items-center space-x-1"
                    >
                      <span>Explorer</span>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border border-dashed border-gray-800 rounded-xl">
            <svg className="w-8 h-8 text-gray-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-xs text-gray-500">
              Insira uma carteira para visualizar o histórico das 5 últimas transações.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
