'use client';

import { SolPriceData } from './types';

interface SolPriceCardProps {
  priceData: SolPriceData | null;
  priceLoading: boolean;
  onRefreshPrice: () => void;
  balance: number | null;
}

export default function SolPriceCard({
  priceData,
  priceLoading,
  onRefreshPrice,
  balance
}: SolPriceCardProps) {
  return (
    <aside className="lg:col-span-3 space-y-6">
      {/* Card Cotação Real-Time */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-purple-500/30 transition-all">
        <div className="absolute -top-12 -left-12 w-24 h-24 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all"></div>
        
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Cotação Solana</h2>
          <button 
            type="button"
            onClick={onRefreshPrice}
            disabled={priceLoading}
            className="text-gray-400 hover:text-purple-400 text-xs p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors disabled:opacity-50 cursor-pointer"
            title="Atualizar cotação"
          >
            <svg className={`w-4 h-4 ${priceLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {/* Dólar (USD) */}
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-gray-400">Preço em USD</span>
              {priceData && (
                <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${priceData.usd24hChange >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                  {priceData.usd24hChange >= 0 ? '+' : ''}{priceData.usd24hChange.toFixed(2)}%
                </span>
              )}
            </div>
            <p className="text-3xl font-bold text-white font-mono mt-1">
              {priceData ? `$ ${priceData.usd.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '---'}
            </p>
          </div>

          <hr className="border-gray-800" />

          {/* Real (BRL) */}
          <div>
            <span className="text-xs text-gray-400">Preço em BRL</span>
            <p className="text-2xl font-semibold text-purple-300 font-mono mt-1">
              {priceData ? `R$ ${priceData.brl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '---'}
            </p>
          </div>

          {priceData && (
            <p className="text-[10px] text-gray-500 text-right">
              Atualizado às {priceData.lastUpdated}
            </p>
          )}
        </div>
      </div>

      {/* Card Conversão do Saldo Consultada */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Valor Estimado do Saldo</h3>
        {balance !== null && priceData ? (
          <div className="space-y-3">
            <div className="bg-gray-950 p-3 rounded-xl border border-gray-800">
              <span className="text-[11px] text-gray-400 block">Equivalente em Dólar</span>
              <p className="text-lg font-mono font-bold text-emerald-400 mt-0.5">
                $ {(balance * priceData.usd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </p>
            </div>
            <div className="bg-gray-950 p-3 rounded-xl border border-gray-800">
              <span className="text-[11px] text-gray-400 block">Equivalente em Real</span>
              <p className="text-lg font-mono font-bold text-purple-400 mt-0.5">
                R$ {(balance * priceData.brl).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} BRL
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-gray-500 italic text-center py-4">
            Consulte um saldo de carteira para ver a conversão em tempo real.
          </p>
        )}
      </div>
    </aside>
  );
}
