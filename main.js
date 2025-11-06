const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let itineraryWindow;
let booklistWindow;
let planswindow;

function createMainWindow() {
    mainWindow = new BrowserWindow({
        width: 900,
        height: 700,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
    });
    mainWindow.loadFile('renderer/index.html');
    mainWindow.webContents.openDevTools();
};

function createBookListWindow(authordata) {
    booklistWindow = new BrowserWindow({
        width: 900,
        height: 900,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
    });

    booklistWindow.loadFile(path.join('renderer/booklist.html'));
    booklistWindow.webContents.openDevTools();

    booklistWindow.webContents.on('did-finish-load', () => {
        booklistWindow.webContents.send('author-data', authordata);
    });

    booklistWindow.on('closed', () => {
        booklistWindow = null;
    });
};

function createItineraryWindow(bookData) {
    itineraryWindow = new BrowserWindow({
        width: 600,
        height: 600,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
    });

    itineraryWindow.loadFile('renderer/itinerary.html');
    itineraryWindow.webContents.openDevTools();

    itineraryWindow.webContents.on('did-finish-load', () => {
        itineraryWindow.webContents.send('reading-plan-data', bookData);
    });

    itineraryWindow.on('closed', () => {
        itineraryWindow = null;
    });
};

function createPlansWindow() {
    if(!planswindow) {
        planswindow = new BrowserWindow({
            width: 900,
            height: 900,
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false,
            },
        });

        planswindow.loadFile(path.join('renderer/plans.html'));
        planswindow.webContents.openDevTools();
        planswindow.on('closed', () => {
            planswindow = null;
        });
    } else {
        plans.window.focus()
    }
}

function createEditItineraryWindow(data) {
    itineraryWindow = new BrowserWindow({
        width: 600,
        height: 600,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
    });

    itineraryWindow.loadFile(path.join('renderer/itinerary.html'));
    itineraryWindow.webContents.openDevTools();

    itineraryWindow.webContents.on('did-finish-load', () => {
        itineraryWindow.webContents.send('edit-plan-data', data);
    });

    itineraryWindow.on('closed', () => {
        itineraryWindow = null;
    });
};

function readPlans() {
    const dirPath = path.join(__dirname, 'data')
    const filePath = path.join(__dirname, 'data/itineraries.json');
    if (!fs.existsSync(path.join(dirPath))) {
        fs.mkdirSync(dirPath, { recursive: true });
        return [];
    }
    if (!fs.existsSync(filePath)){
        return [];
    }
    try {
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        return fileContent ? JSON.parse(fileContent) : [];
    } catch (e) {
        console.error("Error reading or parsing itineraries.json:", e);
        return [];
    }
    return [];
}

function writePlans(plans) {
    const filePath = path.join(__dirname, 'data/itineraries.json');
    try{
        if (!fs.existsSync(filePath)) {
            fs.mkdirSync(filePath, { recursive: true });
        }
        fs.writeFileSync(filePath, JSON.stringify(plans, null, 4));
    } catch (e) {
        console.error('Error writing in itineraries.json file:', e);
    }
}

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
    }
});

ipcMain.on('open-book-list-window', (event, authordata) => {
    createBookListWindow(authordata);
});

ipcMain.on('open-reading-plan-window', (event, bookData) => {
    createItineraryWindow(bookData);
});

ipcMain.on('open-plans-window', () => {
    createPlansWindow();
});

ipcMain.on('open-edit-plan-window', (event, data) => { 
    createEditItineraryWindow(data)
    itineraryWindow.webContents.on('did-finish-load', () => {
        itineraryWindow.webContents.send('edit-plan-data', data);
    });
});

ipcMain.on('load-plans', (event) => {
    const plans = readPlans();
    event.reply('plans-data', plans);
});

ipcMain.on('delete-plan', (event, index) => {
    let plans = readPlans();
    if (index >= 0 && index < plans.length) {
        plans.splice(index, 1);
        writePlans(plans);
        if (planswindow) {
            planswindow.webContents.send('plans-updated-success');
        }
    }
});

ipcMain.on('update-plan', (event, data) => {
    let plans = readPlans();
    const index = data.index;
    
    if (index >= 0 && index < plans.length) {
        plans[index] = {
            bookkey: data.bookkey,
            booktitle: data.booktitle,
            bookauthor: data.bookauthor,
            authorkey: data.authorkey,
            plandate: data.plandate,
            plandetails: data.plandetails,
            savedate: new Date().toISOString()
        };
        writePlans(plans);
        if (planswindow) {
            planswindow.webContents.send('plans-updated-success');
        }
    }
});

ipcMain.on('save-itinerary', (event, data) => {
    let plans = readPlans();

    const newplan = {
        bookkey: data.bookkey,
        booktitle: data.booktitle,
        bookauthor: data.bookauthor,
        authorkey: data.authorkey,
        plandate: data.plandate,
        plandetails: data.plandetails,
        savedate: new Date().toISOString()
    };

    plans.push(newplan);
    writePlans(plans);

    console.log(`Reading plan for ${data.booktitle} successfully saved to itineraries.json.`);
    if (planswindow) {
        planswindow.webContents.send('plans-updated-success');
    }
});

app.whenReady().then(createMainWindow);