const { app, BrowserWindow, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;
let loadingWindow;
let serverProcess;
const PORT = 3000;

// Create loading window
function createLoadingWindow() {
    loadingWindow = new BrowserWindow({
        width: 400,
        height: 300,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    loadingWindow.loadURL(`data:text/html;charset=utf-8,
        <html>
        <head>
            <style>
                body {
                    margin: 0;
                    padding: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    height: 100vh;
                    font-family: Arial, sans-serif;
                    background: transparent;
                }
                .container {
                    background: white;
                    padding: 40px;
                    border-radius: 20px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                    text-align: center;
                }
                .spinner {
                    width: 50px;
                    height: 50px;
                    border: 5px solid #f3f3f3;
                    border-top: 5px solid #4F46E5;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 20px;
                }
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                h2 {
                    color: #4F46E5;
                    margin: 0 0 10px 0;
                }
                p {
                    color: #666;
                    margin: 0;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="spinner"></div>
                <h2>Being Suites Inventory</h2>
                <p>Starting application...</p>
            </div>
        </body>
        </html>
    `);
}

// Check if port is available
function isPortAvailable(port) {
    return new Promise((resolve) => {
        const net = require('net');
        const server = net.createServer();
        
        server.once('error', () => {
            resolve(false);
        });
        
        server.once('listening', () => {
            server.close();
            resolve(true);
        });
        
        server.listen(port);
    });
}

// Start the Express server
async function startServer() {
    return new Promise(async (resolve, reject) => {
        // Check if port is available
        const portAvailable = await isPortAvailable(PORT);
        if (!portAvailable) {
            dialog.showErrorBox(
                'Port Already in Use',
                `Port ${PORT} is already in use. Please close any other applications using this port and try again.`
            );
            reject(new Error('Port in use'));
            return;
        }

        // Check if .env file exists
        const envPath = path.join(__dirname, '.env');
        if (!fs.existsSync(envPath)) {
            dialog.showErrorBox(
                'Configuration Missing',
                'The .env configuration file is missing. Please ensure the application is properly installed.'
            );
            reject(new Error('.env file missing'));
            return;
        }

        // Get the correct node executable path
        const nodePath = process.execPath.replace('Being Suites Inventory.exe', 'node.exe');
        const isPackaged = app.isPackaged;
        
        // Use process.execPath for packaged app, 'node' for development
        const nodeExecutable = isPackaged ? process.execPath : 'node';
        
        const serverPath = path.join(__dirname, 'server.js');
        
        console.log('Node executable:', nodeExecutable);
        console.log('Server path:', serverPath);
        console.log('Is packaged:', isPackaged);
        
        // For packaged app, we need to fork the server instead of spawning
        if (isPackaged) {
            // Run server in the same process
            try {
                // Get the unpacked resources path
                const resourcesPath = process.resourcesPath;
                const appPath = path.join(resourcesPath, 'app.asar.unpacked');
                const unpackedServerPath = path.join(appPath, 'server.js');
                
                // Check if unpacked version exists
                const finalServerPath = fs.existsSync(unpackedServerPath) ? unpackedServerPath : serverPath;
                
                console.log('Resources path:', resourcesPath);
                console.log('App path:', appPath);
                console.log('Final server path:', finalServerPath);
                
                // Set working directory to the app path
                const workingDir = fs.existsSync(appPath) ? appPath : path.dirname(finalServerPath);
                process.chdir(workingDir);
                
                // Load and run the server directly
                require(finalServerPath);
                
                // Wait for server to start
                setTimeout(() => {
                    resolve();
                }, 3000);
            } catch (error) {
                console.error('Failed to start server:', error);
                dialog.showErrorBox(
                    'Server Error',
                    `Failed to start the server: ${error.message}\n\nPath: ${serverPath}\nCWD: ${process.cwd()}`
                );
                reject(error);
            }
        } else {
            // Development mode - use spawn
            serverProcess = spawn(nodeExecutable, [serverPath], {
                cwd: __dirname,
                env: { ...process.env },
                stdio: ['ignore', 'pipe', 'pipe']
            });

            let serverStarted = false;

            serverProcess.stdout.on('data', (data) => {
                const output = data.toString();
                console.log(`Server: ${output}`);
                if (output.includes('Server running on port') || output.includes('listening')) {
                    serverStarted = true;
                    resolve();
                }
            });

            serverProcess.stderr.on('data', (data) => {
                console.error(`Server Error: ${data}`);
            });

            serverProcess.on('error', (error) => {
                console.error('Failed to start server:', error);
                dialog.showErrorBox(
                    'Server Error',
                    `Failed to start the server: ${error.message}`
                );
                reject(error);
            });

            serverProcess.on('exit', (code) => {
                if (code !== 0 && !serverStarted) {
                    dialog.showErrorBox(
                        'Server Crashed',
                        `Server exited with code ${code}. Please check your configuration.`
                    );
                    reject(new Error(`Server exited with code ${code}`));
                }
            });

            // Timeout after 15 seconds
            setTimeout(() => {
                if (!serverStarted) {
                    console.log('Server timeout - assuming started');
                    resolve();
                }
            }, 15000);
        }
    });
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        icon: path.join(__dirname, 'frontend/assets/being logo.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false
        },
        autoHideMenuBar: true,
        backgroundColor: '#F9FAFB',
        show: false
    });

    // Show window when ready
    mainWindow.once('ready-to-show', () => {
        if (loadingWindow) {
            loadingWindow.close();
            loadingWindow = null;
        }
        mainWindow.show();
        mainWindow.maximize();
    });

    // Load the app
    mainWindow.loadURL(`http://localhost:${PORT}`);

    // Handle load errors
    mainWindow.webContents.on('did-fail-load', () => {
        setTimeout(() => {
            mainWindow.loadURL(`http://localhost:${PORT}`);
        }, 1000);
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(async () => {
    try {
        console.log('Starting Being Suites Inventory System...');
        createLoadingWindow();
        
        await startServer();
        console.log('Server started successfully');
        
        // Wait a bit for server to be fully ready
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        createWindow();
    } catch (error) {
        console.error('Failed to start application:', error);
        if (loadingWindow) {
            loadingWindow.close();
        }
        app.quit();
    }
});

app.on('window-all-closed', () => {
    if (serverProcess) {
        serverProcess.kill();
    }
    app.quit();
});

app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});

// Cleanup on app quit
app.on('before-quit', () => {
    if (serverProcess) {
        serverProcess.kill();
    }
});
