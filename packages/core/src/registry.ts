import { ActionDefinition, SerializedActionDefinition } from "../types/action";

export class ActionRegistry {
    private actions: Map<string, ActionDefinition> = new Map();

    register(action: ActionDefinition) {
        if (this.actions.has(action.id)) {
            throw new Error(`Action with ID ${action.id} is already registered.`);
        }

        this.actions.set(action.id, action);
    }

    get(id: string): ActionDefinition | undefined {
        return this.actions.get(id);
    }

    getAll(): ActionDefinition[] {
        return Array.from(this.actions.values());
    }

    getAllSerialized(): SerializedActionDefinition[] {
        return Array.from(this.actions.values()).map(action => ({
            ...action,
            handler: undefined
        }));
    }
}
