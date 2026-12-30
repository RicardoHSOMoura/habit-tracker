# Hábitos diários

Aplicativo web para cadastrar hábitos, marcá-los a cada dia e acompanhar uma contagem rigorosa de cada um.

## Como usar

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm test         # testes
npm run build    # versão final em dist/
```

## Regras de contagem

- **Previsto**: dia programado entre a criação do hábito e hoje.
- **Feito**: dia previsto e marcado.
- **Perdido**: dia previsto, anterior a hoje e não marcado.
- **Pendente**: hoje, se previsto e ainda não marcado. Não conta como falha.
- **Taxa**: feitos ÷ (feitos + perdidos), truncada em uma casa decimal.

A semana começa na segunda-feira. Mudar os dias de um hábito vale a partir de hoje; o histórico anterior não muda.
Dias passados podem ser corrigidos no calendário, desde a criação do hábito.

## Dados

Tudo fica no `localStorage` do navegador, sem servidor. Limpar os dados do navegador apaga os hábitos,
então use **Exportar backup** de vez em quando. O endereço (host e porta) também importa: cada um tem seus próprios dados.

## Código

- `src/lib`: datas, regras, contagem e armazenamento, sem React e com testes
- `src/hooks`: estado do aplicativo e data de hoje
- `src/components`: telas
