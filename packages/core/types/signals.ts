// Types for websocket signals

import { SerializedActionDefinition } from "./action";

export type GenericSignal = {
    type: string;
}

export type INIT_ACTIONS = GenericSignal & {
    type: 'INIT_ACTIONS';
    actions: SerializedActionDefinition[];
}

export type ACTION_STATUS = GenericSignal & {
    type: 'ACTION_STATUS';
    actionId: string;
    status: 'running' | 'success' | 'error';
    error?: string;
}

export type TRIGGER_ACTION = GenericSignal & {
    type: 'TRIGGER_ACTION';
    actionId: string;
}

export type Signal = INIT_ACTIONS | ACTION_STATUS | TRIGGER_ACTION;
