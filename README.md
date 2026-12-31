# Sweet_little_Dani
Site de venda de doces da Sweet little Dani, feitos por Daniella jardim

O cliente vê os doces, monta um carrinho e envia o pedido pronto pelo WhatsApp da loja. Feito com React, Vite e Bootstrap, sem servidor nem banco de dados.

## Antes de começar

Instale:

- [Node.js](https://nodejs.org/) 22.13 ou mais novo, que já vem com o npm. Para ver a sua versão, rode `node -v`.
- Microsoft Edge, só para rodar os testes. O Windows já vem com ele.

## Executar o projeto

Abra o terminal na pasta do projeto, a que tem o arquivo `package.json`.

1. Instale as dependências. Só é preciso na primeira vez ou quando elas mudarem:

   ```powershell
   npm install
   ```

2. Inicie o site:

   ```powershell
   npm run dev
   ```

3. Abra o endereço que aparece no terminal, normalmente <http://localhost:5173>.

O site se atualiza sozinho quando você salva um arquivo. Para parar, aperte `Ctrl + C` no terminal.

## Abrir no celular

1. Conecte o celular e o computador à mesma rede.
2. Inicie o site assim:

   ```powershell
   npm.cmd run dev -- --host
   ```

   No Mac ou no Linux, use `npm` no lugar de `npm.cmd`.

3. No celular, abra o endereço que aparece em `Network:`, começando com `http://`.

Enquanto o comando estiver rodando, qualquer aparelho da rede pode abrir o site. Use só em uma rede de confiança.

## Todos os comandos

| Comando | O que faz |
|---|---|
| `npm install` | Instala as dependências |
| `npm run dev` | Inicia o site para desenvolvimento |
| `npm run build` | Gera o site final na pasta `dist/` |
| `npm run preview` | Abre o site final, depois do `build` |
| `npm test` | Roda os testes no Edge |
| `npm run lint` | Procura erros no código |
| `npm run fotos` | Prepara as fotos para o site |

## Mudar o conteúdo

| O que mudar | Onde |
|---|---|
| Doces, preços e categorias | [`src/dados/cardapio.js`](src/dados/cardapio.js) |
| WhatsApp e Instagram | [`src/dados/loja.js`](src/dados/loja.js) |
| Fotos e frases do Sobre | [`src/dados/sobre.js`](src/dados/sobre.js) |

### Incluir fotos

As fotos originais ficam fora deste repositório, em uma pasta ao lado dele: `../material/originais/`. Sem ela, o site funciona, mas `npm run fotos` não.

1. Coloque a foto nessa pasta, com um nome simples, como `cookie-novo.jpg`.
2. Rode `npm run fotos`.
3. Use o nome sem a extensão no arquivo de dados: `foto: 'cookie-novo'`.

Mantenha **todas** as fotos originais na pasta: o comando apaga e recria as fotos do site a partir delas.

## Antes de publicar

- [ ] Preencher o número do WhatsApp em `loja.js`. Sem ele, o site só mostra um aviso.
- [ ] Trocar os doces de exemplo pelos reais e apagar a linha `exemplo: true` de cada um.
- [ ] Trocar as fotos marcadas com `provisoria: true` em `sobre.js`.
- [ ] Rodar `npm run lint`, `npm test` e `npm run build`, sem erros.
- [ ] Publicar o conteúdo da pasta `dist/`.

## Se algo der errado

- **`npm` não é reconhecido:** instale o Node.js e abra o terminal de novo.
- **O PowerShell bloqueia o `npm` por causa de scripts:** use `npm.cmd` no lugar de `npm`.
- **O endereço não é o 5173:** a porta já estava em uso. Abra o que aparece no terminal.
- **O celular não abre o site:** confira se os dois estão na mesma rede e se o firewall permite o Node.js. Redes de convidados costumam bloquear esse acesso.
- **Os testes não começam:** feche outra execução de `npm test`. Eles usam as portas 5174, 5175 e 5176.
