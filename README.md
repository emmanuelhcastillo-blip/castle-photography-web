# Castle Photography

Portfólio de Emmanuel H. Castillo, fotógrafo em Boa Vista, Roraima. A página principal é publicada no [GitHub Pages](https://castlecreative.pro/).

## Arquitetura

- `index.html` contém o portfólio, os pacotes, os serviços de edição, as perguntas frequentes e os contatos. O conteúdo, as fotos em tamanho completo, o menu móvel e os links para o WhatsApp funcionam com HTML e CSS.
- `css/castle.css` reúne a identidade visual, os temas Papel e Câmara escura e o layout responsivo. O tema usa a preferência do sistema até o visitante escolher outro. A escolha fica no navegador.
- `js/castle.js` controla o diálogo de fotos, o tema e as interações da página. `js/booking.js` valida o formulário e prepara o parâmetro `text` do WhatsApp. A confirmação de disponibilidade e o pagamento acontecem em conversa com Emmanuel.
- `js/lens.js` é um módulo carregado no primeiro movimento do mouse sobre a fotografia, em telas elegíveis. A foto HTML é a base. A lente usa o mesmo arquivo, só desenha durante a interação e solta a camada visível quando o contexto falha.
- `antigua/`, `studio/`, `studio-next/` e `studio-v8/` guardam as edições anteriores e seus recursos; não fazem parte da publicação atual (ver _config.yml). O sitemap lista as páginas atuais no domínio próprio.

Ao alterar CSS ou JavaScript, atualize o parâmetro de versão nos HTMLs e na importação de `lens.js` para que o Pages sirva os arquivos atuais mesmo com a versão anterior em cache.

A pasta `_qa/` contém ferramentas de desenvolvimento. A página publicada não exige build JavaScript, servidor de aplicação ou dependências de execução.

## Verificação local

Com Node.js 24 e os navegadores de Playwright instalados:

```sh
npm --prefix _qa ci
npm --prefix _qa exec -- playwright install chromium firefox webkit
npm --prefix _qa run check:vendor
npm --prefix _qa test -- booking.spec.mjs members-entry.spec.mjs
```

A suíte inicia o servidor em `http://127.0.0.1:4173/`, com as mesmas rotas de raiz do domínio comercial. O prefixo histórico `/castle-photography-web/` continua acessível no servidor local. Use `--project=chromium` para executar um único motor e `CASTLE_CHROMIUM` para usar o Chromium do sistema. A suíte local usa `pt-BR` como idioma padrão. Os testes multilíngues informam `?lang=pt`, `?lang=es` e `?lang=en` explicitamente. Consulte o [registro de estado](docs/CASTLE-STATUS.md) para os resultados da suíte geral e do verificador estático.

Para abrir a página localmente e produzir evidências:

```sh
node _qa/serve.mjs
npm --prefix _qa run capture
npm --prefix _qa run lighthouse
```

Execute o servidor em outro terminal. Use `CASTLE_PORT` para alterar a porta local e `CASTLE_URL` para apontar a suíte ou as evidências para um servidor já em execução. `CASTLE_LABEL` identifica a pasta de saída em `_qa/artifacts/`. `CHROME_PATH` permite indicar o executável para Lighthouse. Para comparar uma revisão anterior, execute o mesmo servidor com `CASTLE_SITE_ROOT` apontando para um checkout daquela revisão e `CASTLE_PORT` para outra porta.

O [relatório de auditoria](AUDIT_REPORT.md) reúne achados, medições e capturas. As licenças das fontes locais estão em [Barlow](fonts/OFL-Barlow.txt) e [Oswald](fonts/OFL-Oswald.txt).
