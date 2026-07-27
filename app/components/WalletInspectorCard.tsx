'use client';

interface WalletInspectorCardProps {
  wallet: string;
  setWallet: (addr: string) => void;
  balance: number | null;
  inspectorLoading: boolean;
  message: string;
  isValidAddress: boolean;
  onFetchLastNetworkTransaction: () => void;
  onCheckBalanceAndHistory: () => void;
  onClear: () => void;
}

export default function WalletInspectorCard({
  wallet,
  setWallet,
  balance,
  inspectorLoading,
  message,
  isValidAddress,
  onFetchLastNetworkTransaction,
  onCheckBalanceAndHistory,
  onClear
}: WalletInspectorCardProps) {
  return (
    <section className="lg:col-span-5 space-y-6">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl relative">
        <h2 className="text-lg font-bold text-white mb-2">Inspeção de Carteira</h2>
        <p className="text-xs text-gray-400 mb-6">
          Informe o endereço Base58 da Solana Devnet para verificar saldo e histórico ou capture uma conta ativa recente em tempo real.
        </p>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
          {/* Campo de Entrada de Endereço */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs text-gray-300 font-medium">Endereço Solana (Base58)</label>
              {wallet && (
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${isValidAddress ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {isValidAddress ? 'Válido' : 'Formato Inválido'}
                </span>
              )}
            </div>
            
            <div className="relative">
              <input 
                type="text" 
                placeholder="Cole ou busque uma chave pública..."
                value={wallet}
                onChange={(e) => setWallet(e.target.value)}
                className="w-full bg-gray-950 border border-gray-700 p-3.5 pr-10 rounded-xl text-sm font-mono text-white outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all placeholder:text-gray-600"
              />
              {wallet && (
                <button 
                  type="button"
                  onClick={onClear}
                  className="absolute right-3 top-3.5 text-gray-500 hover:text-gray-300 text-sm cursor-pointer"
                  title="Limpar campo"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button 
              type="button"
              onClick={onFetchLastNetworkTransaction}
              disabled={inspectorLoading}
              className="w-full bg-purple-700 hover:bg-purple-600 active:bg-purple-800 disabled:opacity-50 p-3 rounded-xl text-xs font-semibold text-white transition-all shadow-lg shadow-purple-900/30 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Capturar Bloco Recente</span>
            </button>

            <button 
              type="button"
              onClick={onCheckBalanceAndHistory} 
              disabled={inspectorLoading || !wallet.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 p-3 rounded-xl text-xs font-semibold text-white transition-all shadow-lg shadow-indigo-900/30 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span>Consultar Saldo</span>
            </button>
          </div>
        </form>

        {/* Mensagem e Status Visual */}
        {inspectorLoading && (
          <div className="mt-6 p-4 bg-purple-950/30 border border-purple-800/40 rounded-xl text-center">
            <div className="inline-block animate-spin w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full mb-2"></div>
            <p className="text-xs text-purple-300 animate-pulse font-medium">
              {message || "Carregando..."}
            </p>
          </div>
        )}

        {message && !inspectorLoading && (
          <div className={`mt-6 p-3.5 rounded-xl text-xs text-center border ${message.startsWith('Erro') ? 'bg-red-950/30 border-red-800/40 text-red-300' : 'bg-gray-950 border-gray-800 text-gray-300'}`}>
            {message}
          </div>
        )}

        {/* Exibição do Saldo */}
        {balance !== null && !inspectorLoading && (
          <div className="mt-6 p-6 bg-gradient-to-br from-gray-950 via-gray-900 to-purple-950/40 border border-purple-500/30 rounded-2xl text-center shadow-lg">
            <span className="text-xs text-purple-300 font-medium uppercase tracking-wider">Saldo Devnet Confirmado</span>
            <div className="mt-2 flex items-baseline justify-center space-x-2">
              <span className="text-4xl font-extrabold font-mono text-white tracking-tight">{balance.toFixed(4)}</span>
              <span className="text-xl font-bold text-purple-400 font-mono">SOL</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
