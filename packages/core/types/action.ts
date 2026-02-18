export type SerializedActionDefinition = {
    id: string;
    name: string;
    description?: string;
}

export type ActionDefinition = SerializedActionDefinition & {
    handler: () => Promise<void> | void;
}