export interface Info {
  stack: { name: string };
  service: { id: string; name: string };
  task: { id: string; name: string; slot: number | null };
  node: { id: string; name: string };
}

export interface EnvironmentMap {
  SWARM_STACK_NAME: string;
  SWARM_SERVICE_ID: string;
  SWARM_SERVICE_NAME: string;
  SWARM_TASK_ID: string;
  SWARM_TASK_NAME: string;
  SWARM_TASK_SLOT: number | null;
  SWARM_NODE_ID: string;
  SWARM_NODE_NAME: string;
}

export function load(env?: Readonly<Record<string, string | undefined>>): Info;
export function shortServiceName(stackName: string, fullName: string): string;
export function toMap(info: Info): EnvironmentMap;
