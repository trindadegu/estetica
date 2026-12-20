export interface Servico {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  precoAPartirDe?: boolean;
  duracaoMin: number;
  imagem: string;
  categoria: string;
  destaque: string;
  beneficios: string[];
}

// Preços vindos do site atual. Durações são estimativas operacionais:
// confirme com a clínica antes de vender/ativar para clientes reais.
export const SERVICOS: Servico[] = [
  { id: "limpeza-de-pele", nome: "Limpeza de Pele", descricao: "Tratamento profundo que remove impurezas, desobstrui poros e revitaliza a pele.", preco: 160, duracaoMin: 60, imagem: "/img/limpezapele.jpg", categoria: "Facial", destaque: "Pele renovada e luminosa", beneficios: ["Avaliação da pele","Extração cuidadosa","Finalização calmante"] },
  { id: "massagem-relaxante", nome: "Massagem Relaxante", descricao: "Alívio do estresse e das tensões musculares com técnicas especializadas.", preco: 150, duracaoMin: 60, imagem: "/img/massagem.jpg", categoria: "Bem-estar", destaque: "Pausa profunda para corpo e mente", beneficios: ["Alívio de tensões","Ritual de relaxamento","Bem-estar imediato"] },
  { id: "drenagem-linfatica", nome: "Drenagem Linfática", descricao: "Reduz a retenção de líquidos, melhora a circulação e traz leveza ao corpo.", preco: 120, duracaoMin: 50, imagem: "/img/drenagem.jpg", categoria: "Corporal", destaque: "Leveza e contorno corporal", beneficios: ["Redução de inchaço","Circulação estimulada","Sensação de leveza"] },
  { id: "endermoterapia", nome: "Endermoterapia", descricao: "Tratamento corporal que auxilia no combate à celulite e à flacidez.", preco: 79.99, duracaoMin: 40, imagem: "/img/emagrecimento.jpg", categoria: "Corporal", destaque: "Tecnologia para firmeza e contorno", beneficios: ["Ação anticelulite","Estímulo circulatório","Plano por sessões"] },
  { id: "peeling-de-diamante", nome: "Peeling de Diamante", descricao: "Renovação celular para uma pele mais uniforme, macia e radiante.", preco: 79.99, duracaoMin: 40, imagem: "/img/diamante.jpg", categoria: "Facial", destaque: "Textura uniforme e viço", beneficios: ["Renovação celular","Toque macio","Luminosidade"] },
  { id: "depilacao-a-laser", nome: "Depilação a Laser", descricao: "Tecnologia avançada para redução progressiva e duradoura dos pelos.", preco: 59.99, precoAPartirDe: true, duracaoMin: 30, imagem: "/img/laser.jpg", categoria: "Laser", destaque: "Liberdade dos pelos no dia a dia", beneficios: ["Avaliação prévia","Sessões programadas","Redução progressiva"] },
  { id: "remocao-de-verrugas", nome: "Remoção de Verrugas", descricao: "Procedimento cuidadoso, com avaliação prévia e orientação pós-atendimento.", preco: 99.99, duracaoMin: 30, imagem: "/img/verruga.jpg", categoria: "Procedimentos", destaque: "Cuidado preciso e orientado", beneficios: ["Avaliação prévia","Procedimento cuidadoso","Pós-atendimento claro"] },
  { id: "spa-dos-pes", nome: "Spa dos Pés", descricao: "Cuidado completo para pés macios, relaxados e renovados.", preco: 99.99, duracaoMin: 45, imagem: "/img/spape.jpg", categoria: "Bem-estar", destaque: "Descanso completo para os pés", beneficios: ["Hidratação intensa","Relaxamento","Pés renovados"] },
];

export const CLINICA = {
  nome: "Vida Espaço Estética",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_EMPRESA || "5511967651240",
  endereco: "Rua Guido Bonici, 117 — Jardim das Flores, Osasco/SP",
  horarios: [
    { dias: "Terça a sexta", horario: "09:00 às 18:00" },
    { dias: "Sábado", horario: "09:00 às 16:00" },
    { dias: "Domingo e segunda", horario: "Fechado" },
  ],
};

export function formatarPreco(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
