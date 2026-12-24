# Underfox

O Underfox é um projeto de navegador baseado no [Waterfox](https://www.waterfox.net/), derivado do Firefox. A ideia é manter as abas em grupos na borda inferior da janela. Ao puxar a barra para cima, cada grupo vira uma coluna de um quadro Kanban. Ao recolher o quadro, as abas mantêm a mesma ordem e o mesmo grupo.

## Experimente a barra inferior

O [protótipo interativo](prototype/index.html) usa seis abas de exemplo. A interface nativa do Waterfox ainda permanece inalterada. Para experimentar sem compilar o navegador, execute na raiz do repositório

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory prototype
```

Abra [localhost na porta 8000](http://127.0.0.1:8000/).

1. Arraste a alça para cima ou acione **Expandir quadro** com Enter.
2. Solte Figma sobre MDN para colocá-la antes dessa aba em Pesquisa. Soltar no fundo de uma coluna move a aba para o fim.
3. Recolha o quadro. Figma deve continuar em Pesquisa, antes de MDN.
4. Para mover uma aba pelo teclado, selecione-a com Tab e Enter e use **Mover aba ativa para**.

A organização fica salva no armazenamento local do navegador quando disponível. **Restaurar exemplo** recupera os grupos e a ordem iniciais. Os cartões simulam abas e não carregam sites.

## Próxima etapa

Integrar a barra à janela do Waterfox e usar as abas reais como fonte de dados. A primeira validação deve cobrir abertura, seleção, movimentação e fechamento de abas nas duas visualizações. A restauração de sessão deve respeitar as janelas privativas.

## Compilação do navegador

O código herdado do Waterfox usa o sistema de compilação da Mozilla. Consulte a [documentação do Firefox](https://firefox-source-docs.mozilla.org/) para preparar o ambiente. Os comandos principais são

```sh
./mach bootstrap
./mach build
./mach package
./mach test --auto
```
