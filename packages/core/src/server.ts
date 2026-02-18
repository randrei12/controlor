import { WebSocketServer, WebSocket } from 'ws';
import { ActionRegistry } from './registry';
import sirv from 'sirv';
import http from 'http';
import path from 'path';
import { ACTION_STATUS, INIT_ACTIONS, Signal } from '../types/signals';
import { ActionDefinition } from '../types/action';

//* Key to keep the current running server instance. This helps ensure we don't have any orphan instances (e.g due to hot reload).
const GLOBAL_SERVER_KEY = Symbol.for('controlor.dashboard.instance');
//TODO: this would most probably conflict with a bundler. 
//TODO: Long term solution would be to separate the core and dashboard pacakges,
//TODO: allowing running the dashboard from terminal, independent of the app
const DASHBOARD_PATH = path.join(__dirname, '../dashboard');

export type ServerDashboardOptions = {
    /** Port to run the dashboard on (default: 3000) */
    port?: number;
    /** Hostname to run the dashboard on (default: localhost) */
    hostname?: string;
    /** Whether to enable graceful shutdown (default: true) */
    gracefulShutdown?: boolean;
    /** Whether to enable verbose logging (default: false) */
    verbose?: boolean;
};

export class ServerDashboard {
    // the frontend server instance (dashboard)
    private server: ReturnType<typeof http.createServer> | null = null;
    // Websocker server instance
    private wss: WebSocketServer | null = null;
    private gracefulShutdown: boolean;
    private registry: ActionRegistry;
    private port: number;
    private hostname: string;
    private shutdownHandler: (() => Promise<void>) | null = null;
    private verbose: boolean;

    constructor(options: ServerDashboardOptions) {
        this.registry = new ActionRegistry();
        this.port = options.port || 3000;
        this.hostname = options.hostname || 'localhost';
        this.gracefulShutdown = options.gracefulShutdown ?? true;
        this.verbose = options.verbose ?? false;
    }

    action(definition: ActionDefinition) {
        this.registry.register(definition);
    }

    async stop() {
        // Remove signal listeners if they were added
        if (this.shutdownHandler) {
            process.off('SIGINT', this.shutdownHandler);
            process.off('SIGTERM', this.shutdownHandler);
            this.shutdownHandler = null;
        }

        if (this.wss) {
            //* closing a WS server might hang if there are active connections, so we need to close them first.
            this.wss.clients.forEach(client => client.terminate());
            this.wss.close();
            this.wss = null;
        }

        if (this.server) {
            await new Promise<void>((resolve, reject) => {
                this.server?.close((err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
            this.server = null;
        }

        // Clear global reference if it matches this instance
        const globalServer = (globalThis as any)[GLOBAL_SERVER_KEY];
        if (globalServer === this) {
            delete (globalThis as any)[GLOBAL_SERVER_KEY];
        }
    }

    async start() {
        // Check for existing instance (e.g hot reload)
        const existingServer = (globalThis as any)[GLOBAL_SERVER_KEY] as ServerDashboard | undefined;
        if (existingServer) {
            if (this.verbose) console.log('Stopping previous dashboard instance...');
            await existingServer.stop();
        }

        (globalThis as any)[GLOBAL_SERVER_KEY] = this;

        // cleanup previous instance if exists (though usually we are in a new process)
        if (this.server) {
            if (this.verbose) console.warn('Server already running, stopping it first...');
            await this.stop();
        }

        this.server = http.createServer(sirv(DASHBOARD_PATH, { dev: true, single: true }));

        // Initialize WebSocketServer in "noServer" mode to handle upgrade manually
        this.wss = new WebSocketServer({ noServer: true });

        // We handle the upgrade manually to check the origin for security (CSRF protection)
        this.server.on('upgrade', (request, socket, head) => {
            const { origin } = request.headers;
            const allowed = validateOrigin(origin, this.hostname, this.port);

            if (!allowed) {
                if (this.verbose) console.warn(`Blocked WebSocket connection from origin: ${origin}`);
                socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
                socket.destroy();
                return;
            }

            this.wss?.handleUpgrade(request, socket, head, ws => {
                this.wss?.emit('connection', ws, request);
            });
        });

        this.wss.on('connection', (ws: WebSocket) => {
            if (this.verbose) console.log('Dashboard client connected');

            // Send initial list of actions
            ws.send(JSON.stringify({
                type: 'INIT_ACTIONS',
                actions: this.registry.getAllSerialized()
            } satisfies INIT_ACTIONS));

            ws.on('message', async (message: string) => {
                try {
                    const data: Signal = JSON.parse(message.toString());

                    if (data.type === 'TRIGGER_ACTION') {
                        const action = this.registry.get(data.actionId);
                        if (!action) {
                            ws.send(JSON.stringify({
                                type: 'ACTION_STATUS',
                                actionId: data.actionId,
                                status: 'error',
                                error: 'Action not found'
                            } satisfies ACTION_STATUS));
                            return;
                        }

                        // send a running signal
                        ws.send(JSON.stringify({
                            type: 'ACTION_STATUS',
                            actionId: action.id,
                            status: 'running'
                        } satisfies ACTION_STATUS));

                        try {
                            await action.handler();

                            ws.send(JSON.stringify({
                                type: 'ACTION_STATUS',
                                actionId: action.id,
                                status: 'success'
                            } satisfies ACTION_STATUS));
                        } catch (err: any) {
                            ws.send(JSON.stringify({
                                type: 'ACTION_STATUS',
                                actionId: action.id,
                                status: 'error',
                                error: err.message || 'Unknown error'
                            } satisfies ACTION_STATUS));
                        }
                    }
                } catch (e) {
                    console.error('Failed to parse message', e);
                }
            });
        });

        this.server.listen(this.port, this.hostname, () => {
            console.log(`Controlor Dashboard running at http://${this.hostname}:${this.port}`);

            if (this.gracefulShutdown) {
                this.shutdownHandler = async () => {
                    if (this.verbose) console.log('Shutting down Controlor Dashboard...');
                    await this.stop();
                    if (this.verbose) console.log('Controlor Dashboard stopped.');
                    process.exit(0);
                };

                process.on('SIGINT', this.shutdownHandler);
                process.on('SIGTERM', this.shutdownHandler);
            }
        });
    }
}

/** Returns true if the origin matches the hostname (it means the request is safe). False otherwise. */
function validateOrigin(origin: string | undefined, hostname: string, port: number) {
    if (!origin) return false;

    if (hostname === 'localhost') {
        if (origin === `http://localhost:${port}` || origin === `http://127.0.0.1:${port}`) {
            return true;
        }
    } else if (origin === `http://${hostname}:${port}`) {
        return true;
    }

    return false;
}