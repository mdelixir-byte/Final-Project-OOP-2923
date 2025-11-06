const { ipcRenderer } = require('electron');
const searchBtn = document.getElementById('searchBtn');
const resultDiv = document.getElementById('result');
const viewPlansBtn = document.getElementById('viewPlansBtn');

viewPlansBtn.addEventListener('click', () => {
    ipcRenderer.send('open-plans-window');
});

searchBtn.addEventListener('click', async () => {
   const authorsearch = document.getElementById("author").value;
   fetch(`https://openlibrary.org/search/authors.json?q=${encodeURIComponent(authorsearch)}`)
      .then((response) => response.json())
      .then((search) => {
         console.log("Author Search Results: ", search);
         const authors = search.docs;
         let resultsHTML = '<h2>Select Author to View Books:</h2>'
         authors.forEach((author) => {
            const authorname = author.name;
            const authorkey = author.key;
            resultsHTML += `
               <div style="border: 3px solid #3e0078ff; background-color: #bda0cdff; padding: 10px; margin-bottom: 15px;">
                  <h4>Author: ${authorname}</h4>
                  <p>Top Work: ${author.top_work}</p>
                  <button class="select-author-btn" 
                        data-key="${authorkey}" 
                        data-name="${authorname}">
                     View Book List
                  </button>
               </div>
            `;
         });
         resultDiv.innerHTML = resultsHTML;
         document.querySelectorAll('.select-author-btn').forEach(button => {
            button.addEventListener('click', (e) => {
               const key = e.target.getAttribute('data-key');
               const name = e.target.getAttribute('data-name');
               ipcRenderer.send('open-book-list-window', { key, name });
            });
         });
      });
});