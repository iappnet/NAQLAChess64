export function safeDatabaseOutput(raw: unknown): string;
export type PortVerdict = {pass: true;published:number;containers:number}|{pass:false;reason:string;container?:number;port?:string};
export function verifyPortBindings(containers: unknown,network:string,networkId?:string,project?:string): PortVerdict;
export function safePortBindings(containers: unknown,network:string): boolean;
