Crash Boxer 🥊
Um jogo de crash multiplayer em tempo real onde um boxeador treina enquanto o multiplicador sobe — e é nocauteado quando a rodada termina. Apostas, cashout e tensão em cada segundo.

Setup
Pré-requisitos: Bun >= 1.x e Docker
bashgit clone <seu-repo>
cd fullstack-challenge-main
bun install
docker compose up -d
Aguarde ~30 segundos para o Keycloak inicializar e acesse http://localhost:3000.
Usuário de teste: player / player123

Arquitetura
O projeto é dividido em dois bounded contexts que se comunicam de forma assíncrona:
Game Service (localhost:4001) — responsável pelo ciclo de vida das rodadas, apostas, lógica de crash e WebSocket. É o coração do sistema: gerencia as transições de estado betting → running → crashed, calcula o crash point via algoritmo provably fair e emite eventos em tempo real para os clientes conectados.
Wallet Service (localhost:4002) — responsável pelo saldo do jogador. Crédito e débito nunca acontecem via REST — apenas via RabbitMQ, garantindo que a carteira seja atualizada de forma assíncrona e desacoplada do fluxo do jogo.
Kong atua como API Gateway na porta 8000, roteando /games/* e /wallets/* para os respectivos serviços.
Keycloak gerencia a autenticação via OIDC com PKCE. O backend valida os JWTs sem depender do Keycloak em cada request — apenas decodifica e extrai o sub como player ID.

Decisões Técnicas
Dinheiro em centavos inteiros (BigInt) — sem ponto flutuante em nenhuma camada. O frontend recebe strings, o banco armazena BIGINT, e toda aritmética usa BigInt no TypeScript. Isso elimina erros de precisão que seriam críticos num contexto financeiro.
Comunicação assíncrona via RabbitMQ — o Game Service publica eventos wallet.update_balance com type: credit | debit. O Wallet Service consome esses eventos de forma independente. Isso desacopla os serviços e permite que o wallet escale separadamente.
Provably Fair — o crash point é gerado antes da rodada começar usando HMAC-SHA256 com serverSeed e publicSeed. O hash é exibido ao jogador antes da rodada, e após o crash o serverSeed é revelado — qualquer um pode verificar que o resultado não foi manipulado.
WebSocket server-side only — todas as ações (apostar, cashout) são feitas via REST. O WebSocket é usado apenas para push de eventos do servidor para os clientes (round:betting, round:tick, round:crashed). Isso simplifica o controle de estado e evita race conditions.
DDD com separação de camadas — domain não conhece infraestrutura. As entidades Round, Bet e Wallet encapsulam suas regras de negócio com métodos como round.start(), bet.cashout(multiplier), wallet.debit(amount). Os repositórios são interfaces no domínio, implementadas na infraestrutura com Prisma.

Fluxo do Jogo
1. Fase de apostas (10s) — jogadores apostam via POST /games/bet
2. Início da rodada — multiplicador começa em 1.00x e sobe continuamente
3. Cashout — jogador saca via POST /games/bet/cashout (payout = aposta × multiplicador)
4. Crash — rodada termina, apostas pendentes são perdidas
5. Nova rodada começa após 3 segundos

Endpoints
ServiçoEndpointAuthDescriçãoWalletPOST /walletsSimCria carteiraWalletGET /wallets/meSimSaldo do jogadorGameGET /games/rounds/currentNãoRodada atualGameGET /games/rounds/historyNãoHistórico paginadoGameGET /games/rounds/:id/verifyNãoVerificação provably fairGameGET /games/bets/meSimApostas do jogadorGamePOST /games/betSimFazer apostaGamePOST /games/bet/cashoutSimSacar

Testes
bash# Unitários — Wallet
cd services/wallets && bun test tests/unit

# Unitários — Game
cd services/games && bun test tests/unit
Wallet: crédito, débito, saldo insuficiente, precisão monetária (8 testes)
Game: ciclo de vida do Round, lógica do Bet, Provably Fair (18 testes)

Stack
CamadaTecnologiaRuntimeBunBackendNestJS + TypeScript strictBancoPostgreSQL + PrismaMensageriaRabbitMQAPI GatewayKongAuthKeycloak (OIDC + PKCE)WebSocketSocket.ioFrontendVite + React + Tailwind v4EstadoZustand

Trade-offs
Sem outbox transacional — se o serviço cair entre salvar a aposta e publicar no RabbitMQ, o evento pode se perder. Numa versão de produção usaria o padrão Outbox para garantir at-least-once delivery.
Sem verificação de assinatura JWT — o backend apenas decodifica o token sem verificar a assinatura do Keycloak. Em produção, verificaria com a chave pública do realm.
Multiplicador calculado no servidor a cada 100ms — funciona bem para um único servidor, mas não escalaria horizontalmente sem um estado compartilhado (Redis, por exemplo).