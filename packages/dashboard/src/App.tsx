import { useState, useEffect, useRef } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import type { ActionDefinition, ActionState } from './types';
import { ActionCard } from './components/ActionCard';

function App() {
    const [connected, setConnected] = useState(false);
    const [actions, setActions] = useState<ActionDefinition[]>([]);
    const [actionStates, setActionStates] = useState<Record<string, ActionState>>({});
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        const connect = () => {
            // Use the proxy path if in dev, or absolute if needed.
            // Vite proxy forwards /ws -> ws://localhost:3000
            // In production, it might be same origin.
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            // If dev, use /ws, else use location.host
            const wsUrl = import.meta.env.DEV
                ? `${protocol}//${window.location.host}/ws`
                : `${protocol}//${window.location.host}`;

            const ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                setConnected(true);
                console.log('Connected to server');
            };

            ws.onclose = () => {
                setConnected(false);
                console.log('Disconnected');
                // Reconnect after 3s
                setTimeout(connect, 3000);
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);

                    if (data.type === 'INIT_ACTIONS') {
                        setActions(data.actions);
                    } else if (data.type === 'ACTION_STATUS') {
                        setActionStates(prev => ({
                            ...prev,
                            [data.actionId]: {
                                status: data.status,
                                output: data.output,
                                error: data.error
                            }
                        }));
                    }
                } catch (e) {
                    console.error('Failed to parse message', e);
                }
            };
        };

        connect();

        return () => {
            wsRef.current?.close();
        };
    }, []);

    const triggerAction = (actionId: string) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({
                type: 'TRIGGER_ACTION',
                actionId
            }));
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col p-6">
            <header className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-gray-900">Controlor Dashboard</h1>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${connected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                    {connected ? <Wifi size={16} /> : <WifiOff size={16} />}
                    {connected ? 'Connected' : 'Disconnected'}
                </div>
            </header>

            <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto w-full">
                {actions.length === 0 && connected && (
                    <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-100 shadow-sm">
                        <p>No actions registered.</p>
                    </div>
                )}

                {actions.map(action => (
                    <ActionCard
                        key={action.id}
                        action={action}
                        state={actionStates[action.id] || { status: 'idle' }}
                        onTrigger={() => triggerAction(action.id)}
                        disabled={!connected}
                    />
                ))}
            </main>
        </div>
    );
}

export default App;
