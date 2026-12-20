// Verificações simples e offline do projeto (sem rede, sem Supabase).
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert";

const ler = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const semComentarios = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const script = ler("script.js");
const admin = ler("admin.js");
const index = ler("index.html");
const adminHtml = ler("admin.html");
const schema = ler("supabase/schema.sql");

// Nenhuma senha hardcoded nem prompt/alert no front-end
for (const [nome, bruto] of [["script.js", script], ["admin.js", admin]]) {
  const conteudo = semComentarios(bruto);
  assert(!/SENHA_CORRETA|senha\s*===\s*["']|password\s*===\s*["']|admin123/i.test(conteudo), nome + ": possível senha hardcoded");
  assert(!/\balert\s*\(|\bprompt\s*\(|\bconfirm\s*\(/.test(conteudo), nome + ": alert/prompt/confirm encontrado");
  assert(!/console\.(log|error|warn)/.test(conteudo), nome + ": console com possível dado pessoal");
  assert(!/service_role/.test(conteudo), nome + ": service_role no front-end");
}

// Admin sem innerHTML com dados do usuário
assert(!/innerHTML/.test(semComentarios(admin)), "admin.js usa innerHTML");
assert(admin.includes("textContent"), "admin.js deve renderizar com textContent");
assert(admin.includes("signInWithPassword"), "admin deve usar Supabase Auth");
assert(admin.includes("admin_users"), "admin deve conferir autorização");

// Público: disponibilidade mínima via RPC, mensagem salva e no WhatsApp
assert(script.includes('rpc("horarios_ocupados"'), "disponibilidade deve vir da RPC mínima");
assert(!/from\("agendamentos"\)\s*\.\s*select/.test(script), "público não pode ler a tabela");
assert(script.includes("mensagem"), "mensagem deve ser tratada");
assert(script.includes("Mensagem: "), "mensagem deve ir para o WhatsApp");

// Schema: RLS, constraint única, RPC mínima
for (const trecho of ["enable row level security", "unique (data, horario)", "horarios_ocupados", "admin_users", "is_admin()"]) {
  assert(schema.includes(trecho), "schema sem: " + trecho);
}

// Referências locais do HTML existem
for (const html of [index, adminHtml]) {
  for (const m of html.matchAll(/(?:src|href)="((?:img|config|script|admin|style|index)[^"#]*)"/g)) {
    const caminho = m[1].split("?")[0];
    assert(existsSync(new URL("../" + caminho, import.meta.url)), "referência quebrada: " + caminho);
  }
}

console.log("OK: verificações offline passaram");
