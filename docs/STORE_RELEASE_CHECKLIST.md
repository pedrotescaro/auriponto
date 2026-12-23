# Checklist de Publicação — Google Play & App Store (Auriponto)

## 1. Validação Clínica e Regulatória (Obrigatório antes de pacientes reais)
- [ ] Revisão formal de cada ponto auricular `pending_review` (as 80 fichas novas, `HX10` e `FR-OM1`) por comissão clínica habilitada.
- [ ] Revisão dos 105 protocolos por condição, um a um, incluindo os nomes antigos e as leituras aproximadas (`source_terms`).
- [ ] Identificação do autor da lista "100 Protocolos de Auriculoterapia" e confirmação do direito de uso.
- [ ] Conferência anatômica final das coordenadas no SVG `auriponto-ear-v3` (anterior/posterior, direita/esquerda) por especialistas das escolas Chinesa e Francesa.
- [ ] Parecer jurídico e regulatório (ANVISA / conselhos de classe / LGPD — Encarregado/DPO nomeado).
- [ ] Remoção ou segregação clara de dados demonstrativos fictícios na build de produção.

## 2. Segurança e Infraestrutura
- [ ] Ligar o repositório (`auriRepository.ts`) ao Supabase. Hoje só o login usa o servidor: pacientes, sessões e agenda ficam apenas no aparelho, e `flushSyncQueue` marca como enviado sem enviar.
- [ ] Ligar a opção “Notificações de retorno” a lembretes reais (`expo-notifications` está instalado, mas sem uso).
- [ ] Criar a exclusão de conta e dos dados, no app e por uma página na web.
- [ ] Revisar os alertas de `npm audit` com a versão do Expo usada na publicação.
- [ ] Criar projeto Supabase de produção dedicado e executar em ordem todos os arquivos de `supabase/migrations/` (0001 a 0006).
- [ ] Criar a migração dos 105 protocolos por condição, se eles forem publicados.
- [ ] Configurar `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` via EAS Secrets (nunca expor `service_role`).
- [ ] Habilitar verificação de e-mail, MFA (TOTP) e Google OAuth no Supabase Auth.
- [ ] Ativar backups automáticos diários (PITR) e política de retenção conforme LGPD.

## 3. Lojas (Apple App Store & Google Play)
- [ ] Pesquisa da marca Auriponto no INPI e escolha do domínio.
- [ ] Nova build nativa: ícone e splash novos não aparecem no Expo Go.
- [ ] Medir a fluidez da abertura e do gráfico em aparelho real.
- [ ] Ícone 1024×1024 sem transparência, screenshots para smartphone e tablet.
- [ ] Declaração de Privacidade (App Privacy Nutrition Labels / Data Safety): dados de saúde, contato, fotos (uso exclusivo de acompanhamento clínico, criptografados em trânsito e em repouso).
- [ ] Conta de desenvolvedor do tipo organização, exigida para apps médicos.
- [ ] URL pública da Política de Privacidade e Termos de Uso.
- [ ] Explicação clara para revisão das lojas de que o app não realiza diagnóstico nem prescrição automática.
- [ ] Testes em dispositivos físicos iOS e Android (gestos pinch/pan, câmera, impressão/PDF, offline).
