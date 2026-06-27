# BASE AI - Assistente de Estudos

Interface web de chatbot para estudos, criada com HTML, CSS e JavaScript puro. O frontend envia as mensagens para um webhook do n8n, que processa a conversa com um agente conectado ao Google Gemini.

## Preview

O projeto abre direto em uma tela de chat com:

- layout responsivo;
- menu lateral recolhível;
- indicador de status da IA;
- envio com Enter e quebra de linha com Shift + Enter;
- altura automática do campo de mensagem;
- sessão persistente no navegador via `localStorage`;
- tratamento de erro quando o webhook está offline ou mal configurado.

## Tecnologias

- HTML5
- CSS3
- JavaScript
- n8n
- Google Gemini via n8n

## Estrutura

```text
.
|-- assets/
|   `-- base-ai-mascot.webp
|-- config.js
|-- index.html
|-- n8n-workflow.json
|-- script.js
|-- style.css
`-- README.md
```

## Como Executar Localmente

Como o projeto usa `fetch` para conversar com o webhook, rode um servidor local em vez de abrir o `index.html` diretamente pelo explorador de arquivos.

```bash
python3 -m http.server 8000
```

Depois acesse:

```text
http://localhost:8000
```

## Configuração do Webhook

A URL do webhook fica no arquivo `config.js`:

```js
window.CHATBOT_CONFIG = {
  webhookUrl: "https://seu-workspace.app.n8n.cloud/webhook/chatbot",
};
```

Use sempre a URL de produção do node Webhook do n8n, normalmente com `/webhook/chatbot`.

A URL com `/webhook-test/` funciona apenas enquanto o n8n está aguardando um evento de teste.

## Configuração do n8n

O arquivo `n8n-workflow.json` contém o workflow usado pelo projeto.

Para importar:

1. Abra o n8n.
2. Vá até a área de workflows.
3. Escolha a opção de importar arquivo.
4. Selecione `n8n-workflow.json`.
5. Configure o node `Google Gemini Chat Model` com sua API key do Google AI Studio.
6. Ative o workflow.
7. Copie a Production URL do webhook.
8. Cole essa URL em `config.js`.

O frontend envia as mensagens neste formato:

```json
{
  "message": "Ola",
  "sessionId": "id-da-sessao"
}
```

O workflow deve responder preferencialmente neste formato:

```json
{
  "reply": "Resposta da IA"
}
```

O frontend também aceita respostas em `text`, `output`, `message` ou texto puro.

## Publicar no GitHub

Se ainda não criou o repositório no GitHub, crie um repositório vazio no site do GitHub. Depois, no terminal, dentro da pasta do projeto, rode:

```bash
git add .
git commit -m "Primeira versao do BASE AI"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/NOME-DO-REPOSITORIO.git
git push -u origin main
```

Troque `SEU-USUARIO` e `NOME-DO-REPOSITORIO` pelos dados do seu repositório.

Se o remoto já existir e você só quiser atualizar o GitHub:

```bash
git add .
git commit -m "Atualiza projeto"
git push
```

## Publicar com GitHub Pages

Depois de subir o projeto:

1. Abra o repositório no GitHub.
2. Vá em `Settings`.
3. Entre em `Pages`.
4. Em `Build and deployment`, selecione `Deploy from a branch`.
5. Escolha a branch `main` e a pasta `/(root)`.
6. Salve.

O GitHub vai gerar uma URL pública para acessar o chatbot.

## Observação Sobre a URL do n8n

Como este é um frontend estático, qualquer URL colocada em `config.js` fica visível para quem abrir o site. Isso é normal em projetos frontend, mas vale manter o workflow preparado para receber apenas o que você espera e configurar CORS no n8n quando publicar.
