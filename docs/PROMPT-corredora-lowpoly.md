# Prompt de implementação — Corredora *low poly* da capa

## Objetivo
Substituir a corredora em silhueta da capa por uma corredora **low poly** (corpo formado por triângulos facetados em tons de verde), com **fragmentos triangulares** se desprendendo das costas e do cabelo para representar velocidade, correndo em **loop bem lento** sobre o "42,195 KM".

## Restrições
- Desenho **original**: usar a referência apenas como estilo (facetado + fragmentos). Não decalcar a figura.
- SVG puro + GSAP (já presentes no projeto); sem imagens, sem internet, nítido em qualquer resolução.
- Deve continuar **articulado** (coxa, canela, pé, braço, antebraço, tronco, cabeça, rabo de cavalo) para animar o ciclo de corrida.

## Geometria (facetamento)
1. Cada segmento do corpo é descrito por uma **linha central** e **larguras** para a frente e para trás (mesmo esqueleto da versão atual: coxa 104, canela 100, braço 70, antebraço 62, tronco inclinado ~10° para a frente).
2. Para cada ponto da linha central gerar três vértices: borda da frente (L), centro levemente deslocado ao acaso (C) e borda de trás (R).
3. Entre dois pontos consecutivos, formar **4 triângulos** (L-L'-C, L'-C'-C, C-C'-R, C'-R'-R). Os contornos ficam em segmentos retos, o que dá o aspecto facetado.
4. Cabeça, articulações (joelho, cotovelo, ombro), punho, tênis e rabo de cavalo como **polígonos com leque de triângulos** a partir de um centro deslocado.
5. Aleatoriedade com **semente fixa** (o desenho é sempre igual em toda abertura).

## Cor (paleta verde)
- Tons do mais escuro ao mais claro: `#0B3D1C #0F4D23 #14602C #1D7A35 #258A3E #2F9C48 #3DAA52 #5DBB5A #8CC63F`.
- O tom de cada triângulo = **iluminação falsa** (faces voltadas para a frente/cima mais claras) + variação aleatória pequena → efeito de facetas com luz.
- Membros do lado de trás usam a mesma lógica **deslocada 2 tons para o escuro** (profundidade).
- Uma borda fina da mesma cor do triângulo (stroke 0.6) elimina as frestas entre facetas.

## Fragmentos (velocidade)
- ~34 triângulos pequenos (6–22 px), cores da paleta, nascendo junto às **costas, ao cabelo e à perna de trás**.
- Cada fragmento: aparece (opacidade 0→1), **desliza para trás** (120–340 px para a esquerda, leve desvio vertical), gira e diminui até sumir. Duração 2,4–4,2 s, com início escalonado; a cada repetição recebe nova posição/tamanho (`repeatRefresh`), formando um rastro contínuo e orgânico.
- Fragmentos ficam numa camada própria (não giram com os membros).

## Movimento
- Ciclo de corrida **lento**: 1 passada a cada **1,9 s** (sensação de câmera lenta).
- Amplitudes de corrida veloz: coxa da frente sobe bem (joelho alto), canela de trás dobra na recuperação, braços em 90° com balanço amplo e oposto às pernas, tronco inclinado, sobe‑e‑desce suave, rabo de cavalo acompanhando.
- Entrada: a corredora entra pela esquerda e para sobre o "195"; ao passar, o "42,195 KM" é preenchido de verde claro (mantido da versão aprovada). A pista tracejada é removida (os fragmentos já comunicam velocidade).

## Integração na apresentação
- Novo arquivo `js/runner.js` (função `TCC.makeRunner(grupoSVG, opções)`), carregado antes de `charts.js`.
- A capa (`data-fx="cover"`) monta o "42,195 KM" em contorno + camada de preenchimento + SVG da corredora.
- **Pausar** ciclo e fragmentos quando a capa não está visível; retomar ao voltar (evento de troca de slide do motor).
- **PDF/impressão**: pose fixa, número preenchido, fragmentos congelados.
- `prefers-reduced-motion`: corredora parada em pose de passada, sem fragmentos animados.

## Validação
- Capturar 8 fases da passada para checar anatomia (sem buracos entre facetas, articulações contínuas).
- Gravar vídeo de ~10 s da capa para aprovação.
- Rodar a apresentação inteira sem erros de console e gerar o PDF.
