# Algoritmo de Seleção e Progressão de Casos

## 1. Estrutura de Dados
Os casos são armazenados em um banco de dados (tabela `cases`) com os seguintes atributos principais:
*   `id`: Identificador único.
*   `phase`: Fase do jogo (1, 2 ou 3) a que pertence.
*   `difficulty`: Nível de dificuldade (fácil, médio, difícil).
*   `tags`: Palavras-chave (ex: "pulmao", "coracao", "trauma").

## 2. Estado do Jogador
O sistema mantém o estado do jogador (tabela `sessions` ou `users`):
*   `current_phase`: Fase atual (inicia em 1).
*   `cases_completed`: Lista de IDs de casos já resolvidos na sessão atual.
*   `score`: Pontuação acumulada.

## 3. Lógica de Seleção (Pseudo-código)

```javascript
function getNextCase(userSession) {
  // 1. Determinar Fase Ativa
  let activePhase = userSession.currentPhase;

  // 2. Filtrar Casos Disponíveis
  // Seleciona casos da fase atual que AINDA NÃO foram jogados nesta sessão
  let availableCases = allCases.filter(c => 
    c.phase === activePhase && 
    !userSession.casesCompleted.includes(c.id)
  );

  // 3. Verificação de Fim de Fase
  if (availableCases.length === 0) {
    if (activePhase < 3) {
      // Avança para próxima fase
      userSession.currentPhase++;
      return getNextCase(userSession); // Recursivo para pegar da nova fase
    } else {
      return null; // Jogo Finalizado (Plantão acabou)
    }
  }

  // 4. Sorteio (Randomização Controlada)
  // Pode-se adicionar lógica de "balanceamento" aqui (ex: não repetir tema)
  let selectedCase = availableCases[Math.floor(Math.random() * availableCases.length)];

  return selectedCase;
}
```

## 4. Avaliação e Feedback (Motor de IA)

Quando o jogador submete uma resposta:
1.  O sistema compara a `action_id` escolhida com a `correct_action` do caso.
2.  Se correta, solicita ao jogador uma justificativa (texto livre) ou seleção de diagnóstico.
3.  Envia para a IA (OpenAI) o seguinte prompt estruturado:
    *   **Contexto:** Caso clínico + Achados.
    *   **Escolha do Jogador:** Ação + Diagnóstico + Justificativa.
    *   **Gabarito:** Diagnóstico correto + Explicação correta.
4.  A IA retorna um JSON com:
    *   `score_adjustment`: (0 a 100) baseado na qualidade da justificativa.
    *   `feedback`: Texto curto explicando acertos e erros.

## 5. Critério de Vitória/Derrota
*   Não há "Game Over" imediato.
*   O plantão termina quando todos os casos previstos (ex: 4 por fase) são atendidos.
*   Ao final, exibe-se o "Relatório de Plantão" com nota final (S, A, B, C, D).
