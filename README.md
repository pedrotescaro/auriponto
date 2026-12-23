# Auriponto — Plataforma Profissional de Auriculoterapia

Aplicativo multiplataforma (Android, iOS e Web) desenvolvido em **React Native + Expo + TypeScript + Supabase**, voltado a profissionais habilitados, terapeutas, estudantes e revisores clínicos de auriculoterapia.

> **Aviso importante:** Este software é uma ferramenta educacional e de gestão clínica complementar. Os protocolos e mapas não constituem prescrição automática nem garantia de resultado. Todo uso com pacientes reais está sujeito à validação clínica, jurídica e regulatória (incluindo LGPD — Lei nº 13.709/2018). Todos os dados clínicos presentes no repositório são **100% fictícios**.

---

## Principais Funcionalidades

1. **Identidade Visual & Design System Auriponto**
   - Tema claro verde e branco, tema escuro em grafite neutro com lima só em destaque. Nunito na interface e Outfit no nome do app. Cores em `src/theme/tokens.ts`.
   - Abertura animada com constantes em `src/theme/motion.ts`, pulável com um toque e com versão para movimento reduzido.
   - Modo claro e escuro com estilos compartilhados, internacionalização PT-BR / EN-US, skeleton loading, estados vazios e layout responsivo para smartphones e tablets.
2. **Dashboard Inicial**
   - Cabeçalho verde-escuro curvo com gráfico de área e filtros (`Semana`, `Mês`, `Trimestre`, `Ano`), contagens por período, atalhos rápidos, próximos atendimentos, protocolos favoritos e trilha recente de atividades.
3. **Atlas Interativo em SVG (`auriponto-ear-v3`)**
   - [Conferência individual e fontes](docs/ATLAS.md) dos 98 registros do catálogo, 93 da escola chinesa e 5 da francesa. O marcador é uma projeção educacional.
   - Orelha direita e esquerda (espelhamento geométrico mantendo rótulos legíveis), vista anterior e posterior.
   - 9 regiões anatômicas clicáveis (`HX`, `AH`, `TG`, `AT`, `CO`, `LO`, `TF`, `SF`, `PR`).
   - Zoom por gestos (pinch/double-tap), pan, controles acessíveis (`+`, `-`, `Reset`), seleção individual/múltipla, ocultar/exibir rótulos, filtros por região/favoritos/busca, legenda e modo de visualização de protocolos.
   - Separação estrita entre **Escola Chinesa (GB/T 13734)** e **Escola Francesa (Paul Nogier)**.
   - Pontos `pending_review` ficam sinalizados. Com servidor configurado, são **bloqueados** em atendimentos até a revisão clínica. Na demonstração local, podem ser testados com dados fictícios.
4. **Biblioteca e Editor Visual de Protocolos**
   - 105 protocolos por condição (`src/data/conditionProtocols.ts`), todos em revisão clínica, com o nome usado pela fonte, o código atual e o lugar de cada ponto por escrito.
   - 17 categorias, busca sem acento por condição ou por ponto, favoritos, duplicação, compartilhamento sem dados de pacientes, exportação PDF, seleção de pontos diretamente no Atlas e controle de versões (`protocol_versions`).
5. **Gestão de Pacientes e Anamnese**
   - Cadastro validado com React Hook Form + Zod, prontuário com 5 abas (**Visão geral**, **Anamnese**, **Atendimentos**, **Evolução**, **Documentos**), consentimentos LGPD, arquivamento e anamnese em 5 etapas com rascunhos e histórico de versões.
6. **Registro de Atendimentos (6 Etapas)**
   - Paciente, queixa, pontos, aplicação, resposta e revisão. A escolha da condição marca os pontos e mostra nome e lugar de cada um. O registro salvo é um **snapshot imutável** de pontos e protocolo, com materiais (sementes, esferas, cristais, agulhas ou personalizados).
7. **Evolução Clínica Longitudinal**
   - Gráficos SVG descritivos de EVA dor (0–10), sono e bem-estar, comparação entre sessões, frequência de pontos aplicados e eventos adversos — sem inferir causalidade automática.
8. **Agenda Integrada**
   - Visualização diária, semanal e mensal, agendamento, bloqueio de horários e 6 status (`Agendado`, `Confirmado`, `Em atendimento`, `Concluído`, `Cancelado`, `Não compareceu`).
9. **Relatórios e Documentos PDF**
   - 9 tipos profissionais gerados via `expo-print` + `expo-sharing`, com a mesma orelha do atlas (`scripts/pdf-ear.js` gera a imagem embutida), prévia na tela no computador, aviso ético e confirmação LGPD auditada antes do compartilhamento.
10. **Referências Científicas & Assistente**
    - Referências cadastradas incluem OMS (`WHO/TRM/91.2`), `GB/T 13734-2008`, Ministério da Saúde/UFSC (`PNPIC`), Oleson (2014), Yeh et al. (2014), Lan et al. (2015), Vieira et al. (2018), Moura et al. (2019), Corrêa et al. (2020).
    - Assistente em forma de conversa. É uma busca local no atlas, nos protocolos e nas referências, sem modelo de IA nem serviço externo. Entende onde fica um ponto, pontos para uma condição, protocolos que usam um ponto, cuidados e fontes, e lembra do assunto anterior. Também conversa: cumprimentos, agradecimentos e despedidas têm respostas prontas em `src/services/rag/smallTalk.ts`. Marca o que está em revisão, esconde CPF, e-mail e telefone e recusa diagnóstico ou prescrição. A conversa fica só na memória.
11. **Segurança, RBAC, LGPD e Offline**
    - 4 perfis RBAC (`professional`, `student`, `clinical_reviewer`, `admin` — sem acesso indiscriminado a prontuários).
    - Migrations SQL completas para 25 entidades principais + auxiliares, RLS em todas as tabelas, buckets privados com URLs assinadas e auditoria append-only.
    - Cache local do conteúdo educacional, armazenamento clínico offline criptografado e fila de sincronização com indicador de conectividade.

---

## Instalação e Execução

```bash
npm install
cp .env.example .env
npm run web      # Navegador (Expo Web)
npm run android  # Android
npm run ios      # iOS (macOS)
```

### Variáveis de Ambiente (`.env`)

| Variável | Descrição |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | URL do projeto Supabase (opcional em modo demo local) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Chave pública `anon` (NUNCA use `service_role`!) |
| `EXPO_PUBLIC_GOOGLE_OAUTH_ENABLED` | `true` para exibir botão Google OAuth |
| `EXPO_PUBLIC_APP_ENV` | `development` / `staging` / `production` |

> Sem variáveis Supabase configuradas, o app inicia automaticamente em **Modo Demonstrativo Local Persistente**, permitindo testar todos os 4 perfis RBAC com dados 100% fictícios.

---

## Configuração do Supabase

1. Crie um projeto dedicado no Supabase (PostgreSQL 17).
2. Execute, em ordem, os arquivos de `supabase/migrations/`:
   - `202612210001_initial_schema.sql`
   - `202612210002_rls_and_audit.sql`
   - `202612210003_storage_policies.sql`
   - `202612210004_pinnalume_atlas.sql`
   - `202612210005_wfas_93.sql`
   - `202612220006_atlas_v3.sql` (gerada por `scripts/atlas-sql.js`)

   Os 105 protocolos por condição ainda não têm migração: existem só na base local do app.
3. Popule a base educacional com `supabase/seed.sql`.
4. (Opcional) Publique a Edge Function `supabase/functions/educational-assistant/index.ts`.

---

## Testes e Qualidade

```bash
npm run typecheck      # Verificação TypeScript estrita (tsc --noEmit)
npm test               # Suíte completa Jest (unitários, integração, RBAC, RAG)
npm run test:security  # Testes de segurança RBAC e integridade clínica
npx expo export --platform web
```

---

## Arquitetura do Projeto

```
app/                    # Rotas Expo Router (auth, tabs, pacientes, pontos, protocolos, anamnese, sessões, agenda, relatórios, referências, assistente, ajustes)
assets/images/          # Logo oficial Auriponto, ícones e splash screen
docs/                   # Checklist de publicação nas lojas
src/
  components/           # Brand, Design System UI, Atlas SVG interativo, Gráficos, Evolução
  data/                 # Base educacional e dados clínicos fictícios de demonstração
  hooks/                # TanStack Query, conectividade, responsividade
  i18n/                 # Internacionalização PT-BR e EN-US
  services/             # RBAC, segurança/criptografia, Supabase, repositório unificado, PDF, RAG, Zod
  store/                # Stores Zustand (auth, ui, sync, rascunho de sessão)
  theme/                # Tokens claro/escuro e ThemeProvider
  types/                # Modelos TypeScript das 25+ entidades
supabase/
  migrations/           # Schema SQL, RLS/auditoria e políticas de storage privado
  functions/            # Edge Function educacional RAG
  seed.sql              # Catálogo educacional de demonstração
__tests__/              # Testes de segurança, integridade clínica, atlas/Zod, RAG/offline e integração
```

---

## Build e Publicação (EAS)

```bash
eas build --platform android --profile preview
eas build --platform android --profile production
eas build --platform ios --profile production
eas submit --platform all --profile production
```

Consulte [docs/STORE_RELEASE_CHECKLIST.md](docs/STORE_RELEASE_CHECKLIST.md) antes do envio às lojas.

---

## Pendências de Validação Clínica e Regulatória

- As 80 fichas incluídas com a lista completa, `HX10` e `FR-OM1` estão em `pending_review`. Com servidor configurado, ficam bloqueadas em atendimentos até a validação por comissão revisora.
- Os 105 protocolos por condição vêm de uma lista sem autor nem data identificados. É preciso confirmar os direitos de uso e revisar cada combinação antes de publicar.
- Coordenadas vetoriais em `auriponto-ear-v3` são aproximações anatômicas educacionais e devem passar por calibração final com especialistas antes do uso assistencial.
- O protocolo `Protocolo em Revisão (Condições Crônicas)` aguarda aprovação clínica formal.
- Antes de armazenar dados reais de pacientes em produção, configurar projeto Supabase dedicado, SSL/TLS, backups, política de retenção, DPO/encarregado LGPD e revisão jurídica.

## Licença

Todos os direitos reservados. O código está público só para consulta: veja [LICENSE](LICENSE) e [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
