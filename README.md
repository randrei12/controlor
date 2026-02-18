# @controlor/core

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

A lightweight library to define, manage, and execute server-side actions / tasks in Node.js, Bun, or Deno server applications. The actions are triggered via an auto-generated dashboard UI.

```typescript
server.action({
  id: 'clear-cache',
  name: 'Clear Cache',
  description: 'Clears the server cache.',
  handler: async () => {
    console.log('Clearing cache...');
    await clearCache();
  }
});

server.action({
  id: 'restart-service',
  name: 'Restart Internal Service',
  description: 'Restarts some internal service.',
  handler: async () => {
    console.log('Restarting service...');
    await service.restart();
  }
});
```
![Preview](./preview.png)

## Features

- 🛡️ **Type-safe**: Built with TypeScript for full safety.
- 🔌 **Runtime Agnostic**: Works with Node.js, Bun and anything that supports standard HTTP/WebSocket APIs.
- ⚡ **Real-time**: Built on WebSockets for instant feedback.
- 🚀 **Zero Config UI**: Get a fast, responsive dashboard generated automatically from your action definitions.

## Installation

```bash
npm install @controlor/core
# or
yarn add @controlor/core
# or
pnpm add @controlor/core
# or
bun add @controlor/core
```

## Quick Start

1. Import and initialize the server.
2. Register your actions.
3. Go to the dashboard and trigger some actions!

```typescript
import { ServerDashboard } from '@controlor/core';

// Initialize the server
const server = new ServerDashboard({
  port: 3000,
  // hostname: 'localhost', // default
  // verbose: true, // optional: enable debug logs
});

// Register an action
server.action({
  id: 'restart-server',
  name: 'Restart Server Service',
  description: 'Restarts the main API service gracefully',
  handler: async () => {
    console.log('Restarting service...');
    // perform your logic here, e.g. shell command or internal function
    await clearCache();
    console.log('Cache cleared!');
  }
});

// Start listening
server.start();
```

Visit `http://localhost:3000` to see your dashboard!

## Documentation

### `new ServerDashboard(options)`

Creates a new server instance (which includes the dashboard).

- `options.port` (number): Port to listen on (default: `3000`).
- `options.hostname` (string): Hostname to bind to (default: `'localhost'`).
- `options.gracefulShutdown` (boolean): Whether to handle SIGINT/SIGTERM for cleanup (default: `true`).
- `options.verbose` (boolean): Enable verbose logging (default: `false`).

### `server.action(definition)`

Registers a new action.

- `definition.id` (string): Unique identifier for the action.
- `definition.name` (string): Human-readable display name.
- `definition.description` (string, optional): Description shown in the UI.
- `definition.handler` (function): Async or sync function to execute when triggered.

### `server.start()`

Starts the HTTP and WebSocket servers.

### `server.stop()`

Stops the server and closes all connections.

## Contribution

Contributions are welcome!

1. Fork the repository.
2. Create settings feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m 'Add some amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

## License

Distributed under the MIT License. See `LICENSE` for more information.
