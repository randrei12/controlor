export type ActionStatus = 'idle' | 'running' | 'success' | 'error';

export interface ActionDefinition {
    id: string;
    name: string;
    description?: string;
    danger?: boolean;
}

export interface ActionState {
    status: ActionStatus;
    output?: string;
    error?: string;
}
