# ⚡ Solana Devnet Inspector & Mini Dashboard

Um **Mini Dashboard Full Stack** moderno, de alta performance e totalmente responsivo para a blockchain **Solana (Devnet)**, desenvolvido para o **Desafio Superteam no TDC Floripa**.

Construído utilizando a nova biblioteca oficial **`@solana/kit` (v7.0.0)**, **Next.js 16 (App Router)**, **React 19** e **TailwindCSS 4**.

---

## 💡 Como o Programa Funciona (Para o Usuário Final)

Este aplicativo funciona como um **Inspetor e Detector em Tempo Real da Blockchain Solana**. Ele é dividido em 3 partes principais:

1. **Cotação em Tempo Real (Painel Esquerdo)**:
   - Mostra quanto vale 1 moeda Solana (SOL) em Dólares ($) e em Reais (R$) hoje.
   - Sempre que você consulta o saldo de uma carteira, ele calcula automaticamente quanto dinheiro aquela pessoa tem na conta em Reais (R$) e em Dólares ($).

2. **Radar e Inspetor da Rede (Painel Central)**:
   - **Botão Roxo ("Capturar Bloco Recente")**: Liga um *radar ao vivo* na blockchain. Ele "ouve" os blocos sendo criados na rede e captura o endereço da última pessoa no mundo que acabou de realizar uma transação na Solana.
   - **Botão Azul ("Consultar Saldo")**: Pega a chave da carteira digitada na tela e consulta o saldo real dela diretamente na blockchain Solana.

3. **Histórico Recente (Painel Direito)**:
   - Funciona como o *extrato bancário* daquela conta específica, exibindo as **últimas 5 movimentações** realizadas por ela, com data, horário, status (sucesso ou falha) e um link para abrir o comprovante oficial no explorador da Solana.

---

## 🌟 Funcionalidades Principais

### 1. 📊 Painel de Cotação Solana (USD & BRL)
- **Preço em Tempo Real**: Consulta dinâmica da cotação de Solana em **Dólar ($)** e **Real (R$)** via CoinGecko API.
- **Variação 24h**: Exibição visual de alta ou baixa percentual nas últimas 24 horas.
- **Calculadora do Saldo**: Converte automaticamente o saldo da carteira consultada para o valor equivalente em USD e BRL.
- **Atualização Manual**: Botão dedicado para atualizar a cotação a qualquer momento.

### 2. 🔍 Inspeção de Carteiras & Conexão em Tempo Real
- **Validador de Base58**: Verificação instantânea do formato de endereços públicos Solana antes de disparar requisições.
- **Captura de Bloco Recente (WebSocket Subscriptions)**: Escuta de slots da rede em tempo real via `slotNotifications()` do `@solana/kit`, extraindo o pagador da primeira transação confirmada no slot mais recente.
- **Consulta de Saldo**: Leitura rápida de saldo na blockchain em lamports convertidos para SOL via `rpc.getBalance`.

### 3. 📜 Histórico de Transações Recentes
- **Consulta RPC via `@solana/kit`**: Chamadas otimizadas a `rpc.getSignaturesForAddress(address, { limit: 5 })`.
- **Cards Detalhados**: Exibe o status da transação (Sucesso/Erro), número do Slot, horário formatado do bloco, botão de cópia rápida da assinatura e link direto para visualização no **Solana Explorer (Devnet)**.

---

## 🏗️ Arquitetura Modular do Projeto

O código foi projetado seguindo as melhores práticas de componentes isolados e fortificação de tipos com TypeScript:

```
├── app/
│   ├── components/
│   │   ├── types.ts                # Interfaces TypeScript (SolPriceData, TxHistoryItem)
│   │   ├── SolPriceCard.tsx         # Componente da Cotação SOL (USD/BRL) & Conversor
│   │   ├── WalletInspectorCard.tsx  # Componente do Formulário de Inspeção & Saldo
│   │   └── TxHistoryCard.tsx       # Componente do Histórico das Últimas 5 Transações
│   ├── layout.tsx                  # Layout raiz com estilização e metadata
│   └── page.tsx                    # Dashboard principal que monta o Grid de 3 colunas
├── package.json
└── README.md
```

---

## 🛠️ Tecnologias Utilizadas

- **[Next.js 16](https://nextjs.org/)** (App Router)
- **[React 19](https://react.dev/)**
- **[@solana/kit v7.0.0](https://github.com/solana-labs/solana-web3.js)** (Próxima geração da SDK Solana Web3)
- **[TailwindCSS v4](https://tailwindcss.com/)**
- **[TypeScript 5](https://www.typescriptlang.org/)**
- **RPC Devnet de Alta Performance**: QuickNode RPC Dedicado

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- Node.js 18.x ou superior
- npm / yarn / pnpm

### Passos

1. **Clonar o repositório:**
   ```bash
   git clone https://github.com/seu-usuario/solana-devnet-inspector.git
   cd solana-devnet-inspector
   ```

2. **Instalar as dependências:**
   ```bash
   npm install
   ```

3. **Iniciar o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

4. Acesse `http://localhost:3000` no seu navegador.

5. **Testar Build de Produção:**
   ```bash
   npm run build
   npm run start
   ```

---


