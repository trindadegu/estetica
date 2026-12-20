// Configuração pública do site.
//
// Preencha com a URL do projeto Supabase e a chave "anon" (pública).
// A chave anon NÃO é segredo: quem protege os dados são as políticas RLS
// em supabase/schema.sql. NUNCA coloque aqui a chave service_role,
// senha de admin ou qualquer segredo.
//
// Enquanto os valores abaixo forem os placeholders, o site roda em
// MODO DEMONSTRAÇÃO: mostra os horários como livres e, ao enviar,
// apenas monta a mensagem de WhatsApp sem gravar nada.
window.APP_CONFIG = {
  supabaseUrl: "https://SEU-PROJETO.supabase.co",
  supabaseAnonKey: "SUA-CHAVE-ANON-PUBLICA",
  whatsappEmpresa: "5511967651240",
};
