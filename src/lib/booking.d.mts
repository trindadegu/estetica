export interface Ocupado { inicioMin: number; fimMin: number }
export declare function horarioFuncionamento(dataISO: string): { abre: number; fecha: number } | null;
export declare function minutos(hhmm: string): number;
export declare function hhmm(min: number): string;
export declare function conflita(inicioMin: number, duracaoMin: number, ocupados: Ocupado[]): boolean;
export declare function gerarHorarios(dataISO: string, duracaoMin: number, ocupados?: Ocupado[], passoMin?: number, agora?: { dataISO: string; minutos: number } | null): string[];
export declare function normalizarOcupados(rows: unknown): Ocupado[];
export declare function linkWhatsAppCliente(telefone: string, mensagem?: string): string;
export declare function validarBloqueio(input: { dataISO: string; inicio: string; fim: string; motivo?: string }): string[];
export declare function validarAgendamento(input: { nome: string; telefone: string; servicoId: string; dataISO: string; horario: string }): string[];
export declare function mascaraTelefone(valor: string): string;
