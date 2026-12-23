# Atlas auricular do Auriponto

A escola chinesa reúne os 93 registros da lista WFAS, 84 na vista anterior e 9 na posterior. A escola francesa fica em outra aba com 5 registros. São 98 fichas e 196 projeções ao todo.

## Como conferir as fontes

- [Lista de códigos da UFC, p. 22](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=22) e [figuras 2 e 3, p. 23](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23). O roteiro de 2024 identifica o padrão como WFAS 002:2012. Cada linha chinesa abaixo associa o código à figura correspondente.
- [WFAS 002:2011, seção 4, cópia de consulta](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas). A numeração das subseções é a desta edição. A [GB/T 13734-2008](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=D6A125ED4011A9A625F8A3ACE425EE09) é uma referência de nomenclatura chinesa. Ela não é a origem da numeração das seções abaixo.
- [Auriculotherapy Certification Institute, p. 2](https://www.auriculotherapy.org/wp-content/uploads/2019/06/2-Auriculotherapy-Terms-to-Know.pdf#page=2). Os códigos FR são internos. A [terminologia europeia](https://auriculotherapie.home.blog/2019/07/29/points-chinois-et-europeens/) foi usada para comparar nomes. A equivalência entre Ômega principal e Master Cerebral é provisória.

## Limites da ilustração

As fontes descrevem marcos e áreas anatômicas. As coordenadas abaixo são âncoras do desenho local em 400 × 600, com o trago à direita do observador. A orelha esquerda espelha o eixo horizontal uma vez. Na vista posterior a raiz continua do lado da face. As ilustrações não informam profundidade nem técnica de aplicação.

O marcador serve para selecionar a ficha. Ombro, Pulmão, Amígdala e Sulco posterior também usam faixas. Losangos sinalizam faces ocultas ou internas. A tela prioriza a seleção e limita o número de rótulos visíveis para evitar sobreposição. A busca por código completo isola o ponto.

As 80 fichas novas, HX10 e FR-OM1 começam pendentes de revisão clínica. Todas as projeções começam com is_verified falso. As comparações documentais e os testes de geometria não comprovam eficácia nem substituem a validação presencial por especialista. Sessões anteriores conservam as coordenadas registradas.


## Nomes usados nos protocolos

Os 105 protocolos por condição foram importados de uma lista em PDF que usa nomes antigos de pontos. A conversão está em `src/data/conditionProtocols.ts` e segue o Anexo D da GB/T 13734-2008, que relaciona nomes anteriores e códigos atuais. Cada termo guarda uma destas situações.

- `current`: o nome ainda é usado e aponta para o mesmo ponto.
- `former`: nome antigo com código equivalente na norma. O app mostra o nome da lista e o nome do atlas.
- `approximate`: a lista não permite identificar um código único. A leitura escolhida aparece como aproximada e precisa de revisão.

Zona de correspondência, área do tumor e occipital 2 não têm posição fixa ou equivalente na norma. Aparecem só como texto, sem marcador no mapa. Alcoolismo tem duas combinações na lista e virou dois protocolos. A retirada de sangue citada na lista não é orientada pelo app.

Pontos e protocolos em revisão só entram em atendimentos na demonstração local. Com servidor configurado, `createSession` recusa o que não foi verificado.

## Hélix · vista anterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| HX1 · Centro da orelha | [§ 4.1.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Porção central da raiz do hélix, na crista que divide a concha. | 241, 236 |
| HX2 · Reto | [§ 4.1.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Borda anterior do hélix no prolongamento da raiz, abaixo de HX3. | 306, 218 |
| HX3 · Uretra | [§ 4.1.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Margem anterior do hélix entre Reto e Genitais externos. | 317, 187 |
| HX4 · Genitais externos | [§ 4.1.4](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Hélix anterior junto à extremidade do ramo inferior do anti-hélix, acima de HX3. | 323, 153 |
| HX5 · Ânus | [§ 4.1.5](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Hélix em frente à fossa triangular, entre HX4 e HX6. | 319, 112 |
| HX6 · Ápice anterior | [§ 4.1.6](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Trecho superior do hélix do lado da face, antes do ápice. | 278, 55 |
| HX6,7i · Ápice da orelha | [§ 4.1.7](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Junção de HX6 e HX7 no topo do hélix. A referência anatômica é o ápice da orelha dobrada para a frente. | 222, 30 |
| HX7 · Ápice posterior | [§ 4.1.8](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Arco superior atrás do ápice, em direção ao tubérculo. | 170, 53 |
| HX8 · Tubérculo auricular | [§ 4.1.9](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Relevo do tubérculo na borda posterossuperior do hélix. | 117, 89 |
| HX9 · Hélix 1 | [§ 4.1.10](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Primeira faixa da borda posterior abaixo do tubérculo, acima de HX10. | 78, 161 |
| HX10 · Hélix 2 | [§ 4.1.11](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Borda do hélix na zona 10, logo abaixo de Hélix 1 (HX9) e acima de Hélix 3 (HX11). | 61, 235 |
| HX11 · Hélix 3 | [§ 4.1.12](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Terceira faixa descendente do hélix, entre HX10 e HX12. | 73, 324 |
| HX12 · Hélix 4 | [§ 4.1.13](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Última faixa do hélix, onde a borda curva em direção ao lóbulo. | 112, 410 |

## Fossa Escafoide · vista anterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| SF1 · Dedos da mão | [§ 4.2.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Extremidade superior da escafa, junto ao arco do hélix. | 185, 83 |
| SF2 · Punho | [§ 4.2.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Segunda faixa da escafa, abaixo de SF1 e acima do cotovelo. | 132, 139 |
| SF1,2i · Fluxo do vento | [§ 4.2.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Limite entre as duas primeiras faixas da escafa, à frente do tubérculo. | 154, 107 |
| SF3 · Cotovelo | [§ 4.2.4](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Terceira faixa da escafa entre Punho e Ombro. | 110, 192 |
| SF4,5 · Ombro | [§ 4.2.5](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Faixa das zonas 4 e 5 da escafa, entre o hélix e o anti-hélix, abaixo de Cotovelo (SF3) e acima de Clavícula (SF6). | 100, 282 |
| SF6 · Clavícula | [§ 4.2.6](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Extremidade inferior da escafa, após as duas faixas do ombro. | 141, 391 |

## Anti-hélix · vista anterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| AH1 · Calcanhar | [§ 4.3.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Ponta anterossuperior do ramo superior do anti-hélix, voltada para a face. | 253, 78 |
| AH2 · Dedos do pé | [§ 4.3.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Setor posterior da ponta do ramo superior, sob o ápice da orelha. | 225, 78 |
| AH3 · Tornozelo | [§ 4.3.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | No ramo superior, logo abaixo das áreas do calcanhar e dos dedos. | 220, 96 |
| AH4 · Joelho | [§ 4.3.4](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Terço médio do ramo superior do anti-hélix. | 199, 119 |
| AH5 · Quadril | [§ 4.3.5](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Base do ramo superior, no terço junto à bifurcação do anti-hélix. | 180, 149 |
| AH6 · Nervo ciático | [§ 4.3.6](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Dois terços anteriores do ramo inferior, antes da junção com o hélix. | 268, 157 |
| AH6a · Simpático | [§ 4.3.7](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Extremo anterior do ramo inferior do anti-hélix, na junção com a face interna da borda do hélix. A dobra encobre o local. | 303, 149 |
| AH7 · Glúteo | [§ 4.3.8](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Terço posterior do ramo inferior, próximo à bifurcação. | 221, 162 |
| AH8 · Abdome | [§ 4.3.9](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Faixa anterior dos dois quintos superiores do corpo do anti-hélix. | 160, 195 |
| AH9 · Vértebras lombossacras | [§ 4.3.10](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Atrás de AH8 na porção superior do corpo do anti-hélix. | 141, 189 |
| AH10 · Tórax | [§ 4.3.11](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Faixa voltada para a concha nos dois quintos médios do corpo do anti-hélix. | 144, 294 |
| AH11 · Vértebras torácicas | [§ 4.3.12](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Face posterior do corpo do anti-hélix na altura de AH10. | 127, 294 |
| AH12 · Pescoço | [§ 4.3.13](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Faixa anterior do quinto inferior do corpo do anti-hélix, junto ao antítrago. | 175, 379 |
| AH13 · Vértebras cervicais | [§ 4.3.14](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Quinto inferior do anti-hélix, atrás da região do pescoço. | 157, 380 |

## Fossa Triangular · vista anterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| TF1 · Fossa triangular superior | [§ 4.4.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Parte alta do terço anterior da fossa triangular, próxima ao hélix. | 286, 104 |
| TF2 · Genitais internos | [§ 4.4.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Parte baixa do terço anterior da fossa triangular, junto ao ramo inferior. | 289, 128 |
| TF3 · Centro da fossa triangular | [§ 4.4.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Terço médio da depressão entre os dois ramos do anti-hélix. | 263, 121 |
| TF4 · Shen Men | [§ 4.4.4](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Parte superior do terço posterior da fossa triangular, entre os dois ramos do anti-hélix. | 234, 128 |
| TF5 · Pelve | [§ 4.4.5](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Parte inferior do terço posterior da fossa triangular, abaixo de Shen Men. | 239, 143 |

## Trago · vista anterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| TG1 · Trago superior | [§ 4.5.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Metade superior da face externa do trago. | 300, 313 |
| TG2 · Trago inferior | [§ 4.5.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Metade inferior da face externa do trago. | 302, 365 |
| TG1u · Orelha externa | [§ 4.5.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Margem superior do trago, logo abaixo da raiz do hélix, à frente da incisura supratrágica. | 306, 289 |
| TG1p · Ápice do trago | [§ 4.5.4](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Saliência superior na borda posterior do trago. | 275, 301 |
| TG1,2i · Nariz externo | [§ 4.5.5](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Centro da face externa do trago, sobre a divisão entre TG1 e TG2. | 299, 339 |
| TG2p · Suprarrenal | [§ 4.5.6](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Borda posterior da zona inferior do trago, no extremo de sua proeminência inferior. | 278, 362 |
| TG3 · Faringe e laringe | [§ 4.5.7](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Metade superior da superfície interna do trago, voltada para o conduto auditivo. | 282, 320 |
| TG4 · Nariz interno | [§ 4.5.8](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Metade inferior da superfície interna do trago, sob TG3. | 284, 345 |
| TG2l · Incisura intertrágica anterior | [§ 4.5.9](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Margem inferior do trago no lado anterior da incisura intertrágica. | 291, 388 |

## Antítrago · vista anterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| AT1 · Fronte | [§ 4.6.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Terço anterior da superfície lateral do antítrago, perto da incisura intertrágica. | 239, 406 |
| AT1l · Incisura intertrágica posterior | [§ 4.6.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Borda inferior de AT1 no lado posterior da incisura intertrágica. | 254, 415 |
| AT2 · Têmpora | [§ 4.6.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Centro da face lateral do antítrago, entre Fronte e Occipital. | 210, 409 |
| AT3 · Occipital | [§ 4.6.4](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Parte posterior da face lateral do antítrago, junto ao anti-hélix. | 181, 412 |
| AT4 · Subcórtex | [§ 4.6.5](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Face medial do antítrago, voltada para a concha. O símbolo mostra a projeção da face interna. | 205, 382 |
| AT1,2,4i · Ápice do antítrago | [§ 4.6.6](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Ponta livre do antítrago, onde as regiões AT1 e AT2 encontram a face interna AT4. | 222, 384 |
| AT2,3,4i · Centro da borda do antítrago | [§ 4.6.7](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Meio da borda livre entre a ponta do antítrago e a incisura junto ao anti-hélix. | 195, 387 |
| AT3,4i · Tronco encefálico | [§ 4.6.8](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Incisura entre o anti-hélix e o antítrago, na transição de AT3 para AT4. | 180, 397 |

## Concha · vista anterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| CO1 · Boca | [§ 4.7.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Na cava da concha, imediatamente abaixo do terço anterior da raiz do hélix. | 275, 263 |
| CO2 · Esôfago | [§ 4.7.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Faixa da cava sob o terço médio da raiz do hélix. | 234, 266 |
| CO3 · Cárdia | [§ 4.7.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Na cava, sob o terço posterior da raiz do hélix, perto do estômago. | 198, 271 |
| CO4 · Estômago | [§ 4.7.4](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Extremidade da raiz do hélix, onde a crista se desfaz na concha. | 172, 263 |
| CO5 · Duodeno | [§ 4.7.5](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Terço posterior da faixa da cimba que acompanha a borda superior da raiz do hélix. | 188, 232 |
| CO6 · Intestino delgado | [§ 4.7.6](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Terço médio da faixa da cimba acima da raiz do hélix. | 217, 214 |
| CO7 · Intestino grosso | [§ 4.7.7](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Terço anterior da faixa da cimba acima da raiz do hélix, próximo ao hélix. | 261, 195 |
| CO6,7i · Apêndice | [§ 4.7.8](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Limite de CO6 com CO7 na faixa da cimba acima da raiz do hélix. | 241, 203 |
| CO8 · Ângulo da concha superior | [§ 4.7.9](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Canto anterior da cimba sob a extremidade do ramo inferior do anti-hélix. | 284, 176 |
| CO9 · Bexiga | [§ 4.7.10](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Parte superior da cimba, abaixo do centro do ramo inferior do anti-hélix. | 264, 181 |
| CO10 · Rim | [§ 4.7.11](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Na cimba da concha, logo abaixo da porção posterior do ramo inferior do anti-hélix. | 237, 185 |
| CO9,10i · Ureter | [§ 4.7.12](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Transição entre as regiões de Bexiga e Rim, na parte alta da cimba. | 251, 183 |
| CO11 · Pâncreas e vesícula biliar | [§ 4.7.13](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Porção posterior e superior da cimba da concha, acima da área de Fígado. | 199, 193 |
| CO12 · Fígado | [§ 4.7.14](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Setor posteroinferior da cimba da concha, acima da extremidade da raiz do hélix. | 172, 219 |
| CO6,10i · Centro da concha superior | [§ 4.7.15](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Encontro de CO6 com CO10, na parte central da cimba. | 228, 202 |
| CO13 · Baço | [§ 4.7.16](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Setor posterior e superior da cava, abaixo da extremidade da raiz do hélix. | 164, 281 |
| CO15 · Coração | [§ 4.7.17](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Centro da depressão da cava da concha, abaixo da raiz do hélix. | 215, 339 |
| CO16 · Traqueia | [§ 4.7.18](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Entre o centro da cava e a abertura do conduto auditivo externo. | 245, 324 |
| CO14 · Pulmão | [§ 4.7.19](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Área da cava da concha que contorna Coração (CO15) e Traqueia (CO16). A faixa representa a extensão aproximada dessa área. | 173, 319 |
| CO17 · Triplo aquecedor | [§ 4.7.20](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Abaixo e atrás da abertura do conduto auditivo, entre Pulmão e Endócrino. | 251, 365 |
| CO18 · Endócrino | [§ 4.7.21](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Face interna da incisura intertrágica, na porção anteroinferior da cava da concha. | 257, 393 |

## Lóbulo · vista anterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| LO1 · Dente | [§ 4.8.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Célula anterior da fileira superior do lóbulo, junto à face. | 273, 449 |
| LO2 · Língua | [§ 4.8.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Célula central da fileira superior do lóbulo. | 220, 450 |
| LO3 · Mandíbula | [§ 4.8.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Célula posterior da fileira superior do lóbulo, sob o fim do hélix. | 164, 446 |
| LO4 · Lóbulo anterior | [§ 4.8.4](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Setor anterior da fileira média do lóbulo, entre Dente e a faixa inferior. | 269, 497 |
| LO5 · Olho | [§ 4.8.5](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Célula central da grade de nove setores do lóbulo. | 222, 496 |
| LO6 · Orelha interna | [§ 4.8.6](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Setor posterior da fileira média do lóbulo. | 177, 495 |
| LO5,6i · Bochecha | [§ 4.8.7](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Divisão entre o centro e a porção posterior da fileira média do lóbulo. | 199, 496 |
| LO7,8,9 · Amígdala | [§ 4.8.8](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 2](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Conjunto dos três setores inferiores do lóbulo, representado por uma faixa. | 227, 545 |

## Região Posterior · vista posterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| P1 · Coração posterior | [§ 4.9.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 3](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Setor superior da face posteromedial, acima do nível da bifurcação do sulco. | 165, 111 |
| P2 · Pulmão posterior | [§ 4.9.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 3](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Faixa média da face posterior junto à inserção da orelha na cabeça. | 267, 265 |
| P3 · Baço posterior | [§ 4.9.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 3](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Centro da face posterior, entre os setores de Pulmão e Fígado. | 210, 268 |
| P4 · Fígado posterior | [§ 4.9.4](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 3](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Faixa média da face posterior no lado da borda livre, além do sulco. | 114, 269 |
| P5 · Rim posterior | [§ 4.9.5](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 3](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Setor inferior da face posterior, na região do lóbulo. | 208, 488 |
| Ps · Sulco posterior | [§ 4.9.6](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 3](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Na face posterior, o sulco acompanha o relevo do anti-hélix e se ramifica atrás de seus dois ramos. | 168, 265 |

## Raiz da orelha · vista posterior

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| R1 · Raiz superior da orelha | [§ 4.10.1](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 3](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Extremidade superior da linha de inserção do pavilhão na cabeça. | 266, 69 |
| R2 · Raiz do vago auricular | [§ 4.10.2](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 3](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Reentrância na raiz posterior correspondente ao relevo da raiz do hélix. | 298, 291 |
| R3 · Raiz inferior da orelha | [§ 4.10.3](https://www.scribd.com/document/691343381/auricular-acupuncture-point-wfas) · [Fig. 3](https://gaipa.ufc.br/wp-content/uploads/2024/01/roteiro-estudos-auriculo-2024.pdf#page=23) | Extremidade inferior da inserção da orelha na cabeça, junto ao lóbulo. | 257, 528 |

## Escola francesa

| Código e nome | Fonte | Localização de referência | Âncora D |
| --- | --- | --- | --- |
| FR-PZ · Ponto Zero | [LM 0](https://www.auriculotherapy.org/wp-content/uploads/2019/06/2-Auriculotherapy-Terms-to-Know.pdf#page=2) | Entalhe na raiz do hélix, na transição da crista para a concha. | 223, 241 |
| FR-MS · Mestre Sensorial | [Abaixo de LM 13](https://www.auriculotherapy.org/wp-content/uploads/2019/06/2-Auriculotherapy-Terms-to-Know.pdf#page=2) | Centro do lóbulo, abaixo do marco do antítrago (LM 13). | 217, 488 |
| FR-TH · Tálamo | [LM 13](https://www.auriculotherapy.org/wp-content/uploads/2019/06/2-Auriculotherapy-Terms-to-Know.pdf#page=2) | Parede da concha atrás do antítrago, junto ao marco LM 13. A face interna está projetada no desenho. | 208, 377 |
| FR-MO · Mestre da Oscilação | [Subtrago](https://www.auriculotherapy.org/wp-content/uploads/2019/06/2-Auriculotherapy-Terms-to-Know.pdf#page=2) | Sob o subtrago, na face oculta da porção inferior do trago. O símbolo indica uma projeção. | 284, 376 |
| FR-OM1 · Ômega principal | [Abaixo de LM 9](https://www.auriculotherapy.org/wp-content/uploads/2019/06/2-Auriculotherapy-Terms-to-Know.pdf#page=2) | Região do lóbulo próxima à face, abaixo da incisura intertrágica. Identificação provisória com o ponto cerebral mestre. A equivalência entre os nomes permanece em revisão. | 269, 455 |
