// Edge Function (Deno / Supabase) — Assistente Educacional RAG do Auriponto
// Regras de segurança:
// 1. Consulta exclusivamente conteúdo revisado (review_status = 'verified').
// 2. Não envia PHI (dados identificáveis de pacientes) a provedores externos.
// 3. Não realiza diagnóstico nem prescrição autônoma.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const BLOCKED_CLINICAL_PATTERNS = [
  /diagn[oó]stic/i,
  /prescrev/i,
  /receit/i,
  /substituir?\s+(o\s+)?rem[eé]dio/i,
  /parar\s+de\s+tomar/i,
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Não autenticado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { query } = await req.json();
    const safeQuery = String(query ?? '').trim().slice(0, 500);

    if (!safeQuery) {
      return new Response(JSON.stringify({ error: 'Consulta vazia.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (BLOCKED_CLINICAL_PATTERNS.some((p) => p.test(safeQuery))) {
      return new Response(
        JSON.stringify({
          refused: true,
          answer:
            'Este assistente é exclusivamente educacional. Não realizo diagnósticos, não prescrevo tratamentos e não recomendo alteração de medicamentos. A conduta clínica cabe ao profissional habilitado.',
          sources: [],
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const [pointsRes, protocolsRes, refsRes] = await Promise.all([
      supabase
        .from('auricular_points')
        .select('id, code, name_pt, name_en, location_description, evidence_level')
        .eq('review_status', 'verified')
        .or(`name_pt.ilike.%${safeQuery}%,code.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`)
        .limit(5),
      supabase
        .from('protocols')
        .select('id, name, therapeutic_objective, evidence_level')
        .eq('review_status', 'verified')
        .eq('is_public_educational', true)
        .or(`name.ilike.%${safeQuery}%,description.ilike.%${safeQuery}%`)
        .limit(4),
      supabase
        .from('scientific_references')
        .select('id, title, authors, publication_year, pmid, doi')
        .eq('review_status', 'verified')
        .or(`title.ilike.%${safeQuery}%,authors.ilike.%${safeQuery}%`)
        .limit(4),
    ]);

    return new Response(
      JSON.stringify({
        refused: false,
        answer: 'Resultados recuperados exclusivamente da base educacional revisada do Auriponto.',
        points: pointsRes.data ?? [],
        protocols: protocolsRes.data ?? [],
        references: refsRes.data ?? [],
        disclaimer:
          'Conteúdo estritamente educacional. Não substitui avaliação clínica nem constitui prescrição automática.',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
