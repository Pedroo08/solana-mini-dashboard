'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  address,
  signature
} from '@solana/kit';

import { SolPriceData, TxHistoryItem } from './components/types';
import SolPriceCard from './components/SolPriceCard';
import WalletInspectorCard from './components/WalletInspectorCard';
import TxHistoryCard from './components/TxHistoryCard';

/**
 * Endpoints da Solana Devnet (QuickNode de alta performance disponibilizado no Desafio TDC)
 */
const RPC_ENDPOINT = 'https://polished-dry-forest.solana-devnet.quiknode.pro/c5943463eb6799a039aee8340e2028f80bcc570d/';
const WSS_ENDPOINT = 'wss://polished-dry-forest.solana-devnet.quiknode.pro/c5943463eb6799a039aee8340e2028f80bcc570d/';

/**
 * Instanciação única dos clientes de RPC e Subscriptions do Solana Kit.
 */
const rpc = createSolanaRpc(RPC_ENDPOINT);
const rpcSubscriptions = createSolanaRpcSubscriptions(WSS_ENDPOINT);

/**
 * Valida se uma string possui o formato correto de um endereço Solana (Base58)
 */
function isValidSolanaAddress(addr: string): boolean {
  if (!addr || addr.trim() === '') return false;
  try {
    address(addr.trim());
    return true;
  } catch {
    return false;
  }
}

export default function SolanaDashboard() {
  // Estado para armazenar o endereço da carteira no campo de texto
  const [wallet, setWallet] = useState('');

  // Estado para armazenar o saldo formatado em SOL
  const [balance, setBalance] = useState<number | null>(null);

  // Estado para cotação em tempo real de SOL (USD / BRL)
  const [priceData, setPriceData] = useState<SolPriceData | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);

  // Estado para o histórico de transações da carteira consultada
  const [transactions, setTransactions] = useState<TxHistoryItem[]>([]);
  const [txLoading, setTxLoading] = useState(false);

  // Estado para controlar os botões e feedback visual durante requisições assíncronas do inspetor
  const [inspectorLoading, setInspectorLoading] = useState(false);

  // Estado para exibir mensagens de status, sucesso ou erro para o usuário
  const [message, setMessage] = useState('');

  // Feedback visual de cópia da assinatura
  const [copiedSig, setCopiedSig] = useState<string | null>(null);

  /**
   * Busca a cotação atualizada da Solana em USD e BRL via API da CoinGecko (com fallback)
   */
  const fetchSolPrice = useCallback(async () => {
    setPriceLoading(true);
    try {
      const res = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd,brl&include_24hr_change=true'
      );
      if (!res.ok) throw new Error('Falha ao buscar cotação');
      const data = await res.json();

      if (data.solana) {
        setPriceData({
          usd: data.solana.usd,
          brl: data.solana.brl,
          usd24hChange: data.solana.usd_24h_change || 0,
          lastUpdated: new Date().toLocaleTimeString('pt-BR')
        });
      }
    } catch (err) {
      console.warn('Erro ao carregar cotação via CoinGecko, usando dados de demonstração:', err);
      // Fallback seguro caso a API da CoinGecko atinja rate limit
      setPriceData({
        usd: 185.50,
        brl: 1020.25,
        usd24hChange: 2.45,
        lastUpdated: new Date().toLocaleTimeString('pt-BR')
      });
    } finally {
      setPriceLoading(false);
    }
  }, []);

  // Busca a cotação inicial no carregamento da página
  useEffect(() => {
    fetchSolPrice();
  }, [fetchSolPrice]);

  /**
   * Busca o histórico das últimas transações de um endereço via RPC do Solana Kit
   */
  const fetchTransactionHistory = async (targetAddress: string) => {
    setTxLoading(true);
    try {
      const validAddress = address(targetAddress.trim());
      const sigsResponse = await rpc
        .getSignaturesForAddress(validAddress, { limit: 5 })
        .send();

      const mappedTxs: TxHistoryItem[] = sigsResponse.map((item: any) => ({
        signature: item.signature,
        slot: Number(item.slot),
        err: item.err,
        blockTime: item.blockTime ? Number(item.blockTime) : null,
        confirmationStatus: item.confirmationStatus
      }));

      setTransactions(mappedTxs);
    } catch (err) {
      console.error('Erro ao buscar histórico de transações:', err);
      setTransactions([]);
    } finally {
      setTxLoading(false);
    }
  };

  /**
   * 1. Capturar Última Transação da Rede via WebSocket
   */
  const fetchLastNetworkTransaction = async () => {
    if (inspectorLoading) return;

    const abortController = new AbortController();

    try {
      setInspectorLoading(true);
      setMessage('Conectando ao WebSocket da Devnet...');

      const slotSubscription = await rpcSubscriptions
        .slotNotifications()
        .subscribe({
          abortSignal: abortController.signal
        });

      setMessage('Aguardando o próximo bloco com transações...');

      let slotsChecked = 0;
      const MAX_SLOTS = 20;

      for await (const notification of slotSubscription) {
        slotsChecked++;
        const currentSlot = notification.slot;
        setMessage(`Verificando Slot #${currentSlot} (${slotsChecked}/${MAX_SLOTS})...`);

        try {
          // Busca o bloco do slot anterior (currentSlot - 1) para garantir que já esteja 100% indexado no nó RPC
          const targetSlot = currentSlot > BigInt(1) ? currentSlot - BigInt(1) : currentSlot;
          const blockDetails = await rpc
            .getBlock(targetSlot, {
              commitment: 'confirmed',
              maxSupportedTransactionVersion: 0,
              transactionDetails: 'signatures'
            })
            .send();

          if (blockDetails && blockDetails.signatures && blockDetails.signatures.length > 0) {
            const lastSignature = blockDetails.signatures[0];

            const txDetails = await rpc
              .getTransaction(signature(lastSignature), {
                commitment: 'confirmed',
                maxSupportedTransactionVersion: 0,
                encoding: 'jsonParsed'
              })
              .send();

            if (txDetails && txDetails.transaction?.message?.accountKeys) {
              const accountKey = txDetails.transaction.message.accountKeys[0];
              const publicAddressString = typeof accountKey === 'string'
                ? accountKey
                : accountKey.pubkey;

              setWallet(publicAddressString);
              setBalance(null);
              setMessage(`Sucesso! Chave capturada do Slot #${currentSlot}`);

              // Busca automaticamente o histórico do endereço capturado
              fetchTransactionHistory(publicAddressString);

              abortController.abort();
              break;
            }
          }
        } catch (blockErr) {
          console.warn(`Aviso no Slot #${currentSlot}:`, blockErr);
        }

        if (slotsChecked >= MAX_SLOTS) {
          setMessage('Limite de busca atingido. Tente novamente em alguns segundos.');
          abortController.abort();
          break;
        }
      }
    } catch (err) {
      if (abortController.signal.aborted) return;
      console.error('Erro ao escutar a rede:', err);
      setMessage('Erro ao monitorar a rede. Tente novamente.');
    } finally {
      setInspectorLoading(false);
    }
  };

  /**
   * 2. Consultar Saldo e Histórico da Carteira
   */
  const checkBalanceAndHistory = async () => {
    if (inspectorLoading) return;

    const trimmedAddress = wallet.trim();

    if (!isValidSolanaAddress(trimmedAddress)) {
      setMessage('Erro: Por favor, insira um endereço Solana válido.');
      setBalance(null);
      setTransactions([]);
      return;
    }

    try {
      setInspectorLoading(true);
      setMessage('Consultando saldo na Devnet...');

      const myAddress = address(trimmedAddress);
      const { value } = await rpc.getBalance(myAddress).send();

      const solValue = Number(value) / 1_000_000_000;
      setBalance(solValue);
      setMessage('');

      // Carrega o histórico de transações em paralelo
      await fetchTransactionHistory(trimmedAddress);
    } catch (err) {
      console.error('Erro ao consultar saldo:', err);
      setMessage('Erro ao consultar saldo. Verifique a conexão com a Devnet.');
    } finally {
      setInspectorLoading(false);
    }
  };

  /**
   * Copiar assinatura para a área de transferência
   */
  const handleCopySignature = (sigText: string) => {
    navigator.clipboard.writeText(sigText);
    setCopiedSig(sigText);
    setTimeout(() => setCopiedSig(null), 2000);
  };

  /**
   * Limpa todos os dados da tela
   */
  const handleClear = () => {
    setWallet('');
    setBalance(null);
    setTransactions([]);
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-purple-500 selection:text-white pb-12">
      {/* Header Bar */}
      <header className="border-b border-gray-800 bg-gray-900/60 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-purple-600 via-indigo-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none text-white tracking-wide">Solana Dashboard</h1>
              <span className="text-xs text-purple-400 font-mono">Devnet Inspector v2</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping mr-2"></span>
              Devnet Online
            </span>
          </div>
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Card 1: Painel Esquerdo - Cotação SOL */}
          <SolPriceCard
            priceData={priceData}
            priceLoading={priceLoading}
            onRefreshPrice={fetchSolPrice}
            balance={balance}
          />

          {/* Card 2: Painel Central - Inspetor de Carteira */}
          <WalletInspectorCard
            wallet={wallet}
            setWallet={setWallet}
            balance={balance}
            inspectorLoading={inspectorLoading}
            message={message}
            isValidAddress={isValidSolanaAddress(wallet)}
            onFetchLastNetworkTransaction={fetchLastNetworkTransaction}
            onCheckBalanceAndHistory={checkBalanceAndHistory}
            onClear={handleClear}
          />

          {/* Card 3: Painel Direito - Histórico de Transações */}
          <TxHistoryCard
            transactions={transactions}
            txLoading={txLoading}
            copiedSig={copiedSig}
            onCopySignature={handleCopySignature}
          />

        </div>
      </main>
    </div>
  );
}