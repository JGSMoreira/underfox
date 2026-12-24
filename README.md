# Underfox

O Underfox é um projeto de navegador baseado no [Waterfox](https://www.waterfox.net/), derivado do Firefox. A ideia é manter as abas em grupos na borda inferior da janela. Ao puxar a barra para cima, cada grupo vira uma coluna de um quadro Kanban. Ao recolher o quadro, as abas mantêm a mesma ordem e o mesmo grupo.

## Ative a barra inferior

Compile e execute o Underfox com `./mach run`. Em `about:config`, altere
`browser.underfox.tabBoard.enabled` para `true`. A opção é experimental e vem
desativada por padrão.

- Clique no controle de expansão ou arraste-o para cima. A barra recolhida
  mostra os mesmos grupos e a mesma ordem do quadro expandido.
- Clique em um cartão para mudar de aba. Arraste-o para outro grupo ou solte-o
  sobre outra aba para posicioná-lo antes dela.
- Use **Move selected tab** no quadro expandido para mover uma aba pelo teclado.
- Crie, renomeie e personalize as colunas pelo menu de grupos da faixa de abas
  padrão. Sessões e janelas privativas seguem as regras do Waterfox.

Abas fixadas aparecem numa seção própria. Abas em visualização dividida podem
ser selecionadas pelo quadro. Use a faixa padrão para reorganizá-las.

## Compilação do navegador

O código herdado do Waterfox usa o sistema de compilação da Mozilla. Consulte a [documentação do Firefox](https://firefox-source-docs.mozilla.org/) para preparar o ambiente. Os comandos principais são

```sh
./mach bootstrap
./mach build
./mach package
./mach test --auto
```
