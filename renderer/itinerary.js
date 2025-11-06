const { ipcRenderer } = require('electron');

let selectedBook = {};
let editingIndex = -1;
date = ''
plan = ''

ipcRenderer.on('reading-plan-data', (event, bookData) => {
    editingIndex = -1;
    selectedBook = bookData;
    document.getElementById('title').textContent = `Create Reading Plan for ${bookData.title} by ${bookData.authorname}`;
    document.getElementById('saveBtn').textContent = 'Save Changes'
    document.getElementById('dateInput').value = '';
    document.getElementById('planInput').value = '';
});

ipcRenderer.on('edit-plan-data', (event, data) => { 
    editingIndex = data.index;
    const plan = data.plan;
    selectedBook = plan;
    
    document.getElementById('title').textContent = `Edit Plan for ${plan.booktitle} by ${plan.bookauthor}`;
    document.getElementById('dateInput').value = plan.plandate;
    document.getElementById('planInput').value = plan.plandetails;
    document.getElementById('saveBtn').textContent = 'Update Changes';
});

document.getElementById('saveBtn').addEventListener('click', () => {
    const date = document.getElementById('dateInput').value;
    const plan = document.getElementById('planInput').value.trim();
    const planData = { 
        bookkey: selectedBook.key || selectedBook.bookKey, 
        booktitle: selectedBook.title || selectedBook.booktitle,
        bookauthor: selectedBook.authorname || selectedBook.bookauthor,
        authorkey: selectedBook.authorkey || selectedBook.authorKey,
        plandate: date,
        plandetails: plan
    };
    if (editingIndex > -1) {
        ipcRenderer.send('update-plan', { ...planData, index: editingIndex });
        alert(`Reading plan was successfully updated!`);
        window.close();
    } else {
        ipcRenderer.send('save-itinerary', planData);
        alert('Reading plan was successfully saved!');
        window.close();
    }
    document.getElementById('dateInput').value = '';
    document.getElementById('planInput').value = '';
});