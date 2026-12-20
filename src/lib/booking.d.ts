export interface Ocupado { inicioMin: number; fimMin: number }
export declare function horarioFuncionamento(dataISO: string): { abre: number; fecha: number } | null;
export declare function minutos(hhmm: string): number;
export declare function hhmm(min: number): string;
export declare function conflita(inicioMin: number, duracaoMin: number, ocupados: Ocupado[]): boolean;
export declare function gerarHorarios(dataISO: string, duracaoMin: number, ocupados?: Ocupado[], passoMin?: number): string[];
export declare function validarAgendamento(input: { nome: string; telefone: string; servicoId: string; dataISO: string; horario: string }): string[];
export declare function mascaraTelefone(valor: string): string;
