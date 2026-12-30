# CLAUDE.md

Este arquivo orienta o Claude Code (claude.ai/code) no trabalho com o código deste repositório.

Um rastreador diário de hábitos: React + TypeScript + Vite, sem backend, com todos os dados no `localStorage`.

## Comandos

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest, execução única
npm run build      # tsc --noEmit e depois vite build em dist/
npm run preview    # serve o dist/ já gerado

npx vitest run src/lib/stats.test.ts        # um arquivo de teste
npx vitest run -t "conta 29 de fevereiro"   # testes cujo nome corresponde
npx tsc --noEmit                            # apenas verificação de tipos
```

Não há linter. A verificação de tipos (modo strict, com `noUncheckedIndexedAccess`) acontece no `build`, não no `test`.

## Commits

Faça commits regulares, com mensagens claras: um commit a cada mudança concluída, sem esperar que peçam, com uma mensagem que diga o que mudou e, quando não for óbvio, por quê.

## Idioma

Textos da interface, mensagens de erro, nomes de testes, comentários no código e o README são em português do Brasil; os identificadores são em inglês. Mantenha essa divisão. A formatação de datas e números usa `pt-BR`.

## Arquitetura

`src/lib` contém lógica pura, sem React, e é a única camada testada. `src/hooks` guarda o estado da aplicação e `src/components` o renderiza. Não há ambiente de testes com DOM (os testes substituem o `localStorage` com `vi.stubGlobal`), portanto coloque em `lib` a lógica que precisa de testes.

**Modelo de dados** (`lib/habits.ts`): um hábito armazena apenas `createdOn`, uma lista `done` de datas e um histórico de `schedules` (`{ from, weekdays }`). Estados dos dias, contagens e taxas nunca são armazenados; `lib/stats.ts` os calcula. `dayState` é a única fonte da verdade, e `canToggle`, as contagens e os botões dos dias se baseiam nela.

**Fluxo de estado**: `useHabits` é dono de todo o `AppData`, grava-o no `localStorage` a cada alteração e o recarrega no evento `storage`, para que as abas abertas fiquem sincronizadas. `useToday` fornece a data de hoje, que muda na virada do dia com a aplicação aberta; repasse `today` adiante em vez de chamar `new Date()` em `lib` ou nos componentes.

**Navegação** baseada em hash, sem router: `#/habito/<id>` mostra a tela de detalhes, e qualquer outro valor mostra o painel (`App.tsx`).

## Invariantes

- **Datas** são dias do calendário local em strings `YYYY-MM-DD` (`DateStr`), comparadas como texto. Faça cálculos com os utilitários de `lib/dates.ts`, que usam UTC apenas como um calendário neutro para evitar desvios do horário de verão. `toDateStr` é a única conversão a partir de um `Date`, e usa o horário local.
- **Dias da semana** são armazenados como 0 = domingo … 6 = sábado, mas as semanas começam na segunda-feira, e `WEEKDAYS` está na ordem de exibição.
- **Schedules** ficam em ordem crescente, e o primeiro começa em `createdOn`. A edição dos dias da semana vale de hoje em diante e nunca reescreve dias passados (`editHabit`).
- **Contagem**: hoje, se estiver agendado e não marcado, está "pendente" e não conta como falta. A taxa é `feitos / (feitos + faltas)`, truncada (não arredondada) em uma casa decimal, de modo que 100% significa que nada foi perdido. As regras completas estão no `README.md`; mantenha-o, assim como o texto explicativo em `HabitDetail.tsx`, em sintonia com `stats.ts`.

## Dados persistidos

`parseData` (`lib/storage.ts`) valida tanto os dados armazenados quanto os backups importados, e reconstrói cada hábito somente a partir de campos conhecidos. Um campo novo em `Habit` também precisa ser adicionado ali, ou será descartado silenciosamente no próximo carregamento. A função aceita apenas `version: 1`, portanto uma mudança de formato exige um caminho de migração para os dados existentes e os backups antigos.

Dados armazenados ilegíveis nunca devem ser sobrescritos automaticamente: `useHabits` ignora edições nesse estado, e `App.tsx` oferece baixar o conteúdo bruto, importar um backup ou redefinir após confirmação.

Os dados são separados por origem, portanto mudar o host ou a porta mostra uma aplicação vazia.

A aplicação também precisa funcionar quando aberta pela rede local em HTTP simples, e é por isso que os IDs não usam `crypto.randomUUID`.
