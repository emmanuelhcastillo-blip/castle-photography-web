# Castle Photography

Portfólio de Emmanuel H. Castillo, fotógrafo em Boa Vista, Roraima. A página principal é publicada no [GitHub Pages](https://castlecreative.pro/).

## Arquitetura

- `index.html` contém o portfólio, os pacotes, os serviços de edição, as perguntas frequentes e os contatos. O conteúdo, as fotos em tamanho completo, o menu móvel e os links para o WhatsApp funcionam com HTML e CSS.
- `css/castle.css` reúne a identidade visual, os temas Papel e Câmara escura e o layout responsivo. O tema usa a preferência do sistema até o visitante escolher outro. A escolha fica no navegador.
- `js/castle.js` ativa filtros, diálogo de fotos, tema e preparação da mensagem de sessão. O formulário monta apenas o parâmetro `text` e abre o WhatsApp. A confirmação de disponibilidade e o pagamento acontecem em conversa com Emmanuel.
- `js/lens.js` é um módulo carregado no primeiro movimento do mouse sobre a fotografia, em telas elegíveis. A foto HTML é a base. A lente usa o mesmo arquivo, só desenha durante a interação e solta a camada visível quando o contexto falha.
- `antigua/`, `studio/`, `studio-next/` e `studio-v8/` guardam as edições anteriores e seus recursos; não fazem parte da publicação atual (ver _config.yml). O sitemap lista as páginas atuais no domínio próprio.

Ao alterar CSS ou JavaScript, atualize o parâmetro de versão nos HTMLs e na importação de `lens.js` para que o Pages sirva os arquivos atuais mesmo com a versão anterior em cache.

A pasta `_qa/` contém ferramentas de desenvolvimento. A página publicada não exige build JavaScript, servidor de aplicação ou dependências de execução.

## Verificação local

Com Node.js 24 e os navegadores de Playwright instalados:

```sh
npm --prefix _qa ci
npm --prefix _qa exec -- playwright install chromium firefox webkit
npm --prefix _qa run check
npm --prefix _qa test
```

A suíte sobe o servidor no caminho de projeto usado pelo Pages. Para testar com o Chromium do sistema, defina `CASTLE_CHROMIUM`. Para rodar só um navegador, use `npm --prefix _qa test -- --project=chromium`.

Para abrir a página localmente e produzir evidências:

```sh
node _qa/serve.mjs
npm --prefix _qa run capture
npm --prefix _qa run lighthouse
```

Execute o servidor em outro terminal. Use `CASTLE_URL` para apontar as evidências ou a suíte para outro endereço. `CASTLE_LABEL` identifica a pasta de saída em `_qa/artifacts/`. `CHROME_PATH` permite indicar o executável para Lighthouse. Para comparar uma revisão anterior, execute o mesmo servidor com `CASTLE_SITE_ROOT` apontando para um checkout daquela revisão e `CASTLE_PORT` para outra porta.

O [relatório de auditoria](AUDIT_REPORT.md) reúne achados, medições e capturas. As licenças das fontes locais estão em [Barlow](fonts/OFL-Barlow.txt) e [Oswald](fonts/OFL-Oswald.txt).
