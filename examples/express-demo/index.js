import express from 'express';
import { ServerDashboard } from '@controlor/core';

const app = express();
const port = 8081;

// Initialize Server Actions Dashboard
const dashboard = new ServerDashboard({
    port: 3000,
    verbose: true
});

let counter = 0;

// Register some actions
dashboard.action({
    id: 'greet',
    name: 'Greet me!',
    description: 'Greets you in the console',
    handler: async () => {
        console.log('Hello there!');
    }
});

dashboard.action({
    id: 'reset-counter',
    name: 'Reset Counter',
    description: 'Resets the counter to 0',
    handler: async () => {
        counter = 0;
    }
});

// Start the dashboard
dashboard.start();

// Start the Express app
app.get('/', (req, res) => {
    res.send(`Website visits: ${++counter}`);
});

app.listen(port, () => {
    console.log(`Express app listening at http://localhost:${port}`);
});
