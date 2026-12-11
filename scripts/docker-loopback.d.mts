export function enforceLoopback(config: unknown): number;
export function startLoopbackTransport(endpoint: string, project: string): Promise<{
  env: NodeJS.ProcessEnv & {DOCKER_HOST: string; SUPABASE_SERVICES_HOSTNAME: string};
  state: {databaseCreates: number; rewrittenBindings: number};
  diagnostics: {lastOperation:string;requests:number;completed:number;upgrades:number;lastStatus:number};
  close(): Promise<void>;
}>;
