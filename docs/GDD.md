# Game Design Document (GDD) - INTEGRA POCUS

## 1. Visão Geral
**Título:** INTEGRA POCUS
**Plataforma:** Web (Navegador)
**Gênero:** Simulação Médica / Educacional / Pixel Art
**Estilo Visual:** Pixel Art (16-bit), vista isométrica ou top-down.
**Público-alvo:** Estudantes de medicina e médicos residentes.

## 2. Objetivo
Treinar o raciocínio clínico aplicado ao POCUS (Point-of-Care Ultrasound) em um ambiente seguro, simulando um plantão hospitalar. O foco é na tomada de decisão e sequência lógica, não apenas na interpretação de imagens.

## 3. Game Loop (Mecânica Principal)
O jogo simula um plantão com fluxo contínuo de pacientes.

1.  **Apresentação:** O jogador recebe um paciente com queixa principal e contexto (ex: "Homem, 65 anos, falta de ar súbita").
2.  **Escolha de Ação:** O jogador escolhe entre opções (ex: "POCUS Pulmonar", "POCUS Cardíaco", "Avaliar VCI", "Anamnese detalhada").
3.  **Execução (Simulada):** Se escolher POCUS, o jogo exibe o "achado" (descrição textual + imagem/vídeo simulado).
4.  **Decisão/Conduta:** O jogador deve interpretar o achado e definir o próximo passo ou diagnóstico (ex: "Linhas B presentes -> Congestão Pulmonar -> Diurético").
5.  **Feedback:** O sistema (IA) avalia a escolha e a justificativa, fornecendo feedback imediato e pontuação.
6.  **Progressão:** O jogador avança para o próximo caso.

## 4. Fases e Progressão
O jogo é dividido em 3 fases (módulos) de complexidade crescente:

*   **Fase 1: Abordagem Inicial**
    *   Foco: Identificar QUANDO usar o POCUS e QUAL exame priorizar.
    *   Casos: Diferenciação básica (ex: dispneia de origem pulmonar vs cardíaca).

*   **Fase 2: POCUS Pulmonar Básico**
    *   Foco: Identificação de padrões pulmonares.
    *   Casos: Linhas A (normal/DPOC), Linhas B (edema), Derrame Pleural, Pneumotórax.

*   **Fase 3: POCUS Cardíaco Básico**
    *   Foco: Avaliação global e janelas básicas.
    *   Casos: Derrame pericárdico, função ventricular grosseiramente reduzida vs normal.

## 5. Pontuação (Scoring)
A pontuação recompensa a precisão e a lógica clínica.
*   **Perfeito (100 pts):** Decisão correta + Justificativa sólida + Sequência ideal.
*   **Bom (60 pts):** Decisão correta, mas justificativa fraca ou sequência sub-ótima.
*   **Regular (30 pts):** Parcialmente correto, conduta segura mas incompleta.
*   **Ruim (0 pts):** Erro grave, conduta perigosa ou incoerente.

## 6. Interface
*   **Entrada/Corredor:** Seleção de pacientes.
*   **Consultório:** Anamnese e exame físico rápido.
*   **Sala de Exames:** Tela principal de interação com o aparelho de ultrassom (simulado).
