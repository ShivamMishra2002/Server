const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

// server.js - minimal Express server template

require('dotenv').config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Basic routes
app.get('/', (req, res) => {
    res.json({ message: 'Server is running' });
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() });
});

// Example API route
app.get('/api/example', (req, res) => {
    res.json({ data: 'example' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Internal Server Error' });
});

// Server start/stop helpers
function startServer(port = process.env.PORT || 3000) {
    const server = app.listen(port, () => {
        console.log(`Server listening on port ${port}`);
    });

    const shutdown = (signal) => {
        console.log(`Received ${signal}. Shutting down...`);
        server.close(() => {
            console.log('Server closed.');
            process.exit(0);
        });
        // Fallback force exit
        setTimeout(() => {
            console.error('Forcing shutdown.');
            process.exit(1);
        }, 10000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    return server;
}

// If run directly, start the server. Otherwise export app for testing.
if (require.main === module) {
    startServer();
}

module.exports = { app, startServer };