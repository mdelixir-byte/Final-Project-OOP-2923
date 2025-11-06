const { ipcRenderer } = require('electron');
const authorNameTitle = document.getElementById('author-name-title');
const resultsDiv = document.getElementById('book-list-results');
let currentAuthor = {};

ipcRenderer.on('author-data', (event, data) => {
    currentAuthor = data;
    authorNameTitle.textContent = `📕 Books by ${currentAuthor.name} 📘`;
    fetchBooks(currentAuthor.name);
});

async function fetchBooks(authorname) {
    fetch(`https://openlibrary.org/search.json?author=${encodeURIComponent(authorname)}`)
        .then((response) => response.json())
        .then((data) => {
            console.log("Book List Results: ", data);
            const books = data.docs;
            let resultsHTML = '<h2>Select a book to create a Reading Plan:</h2>';
            if (books && books.length > 0) {
                books.forEach((bookdoc) => {
                    const title = bookdoc.title;
                    const key = bookdoc.key;
                    const firstpublishyear = bookdoc.first_publish_year;
                    resultsHTML += `
                        <div style="border: 5px solid #3a0066ff; background-color: #cda0c8; padding: 10px; margin-bottom: 10px;">
                            <h4>Title: ${title}</h4>
                            <p><img src="https://covers.openlibrary.org/b/id/${bookdoc.cover_i}-M.jpg"</p>
                            <p>Book Key: ${key.slice(7)}
                            <p>eBook Access: ${bookdoc.ebook_access}</p>
                            <p>First Publish Year: ${firstpublishyear}</p>
                            <p>Edition Count: ${bookdoc.edition_count}</p>
                            <p>Lending Edition: ${bookdoc.lending_edition_s}</p>
                            <button class="create-plan-btn"
                                    data-key="${key}"
                                    data-title="${title}"
                                    data-author-key="${currentAuthor.key}"
                                    data-author-name="${currentAuthor.name}">
                                Create Reading Plan
                            </button>
                        </div>
                    `;
                });
            } else {
                resultsHTML = '<p>No books found for this author.</p>';
            }
            resultsDiv.innerHTML = resultsHTML;
            document.querySelectorAll('.create-plan-btn').forEach(button => {
                button.addEventListener('click', (e) => {
                    const bookData = {
                        key: e.target.getAttribute('data-key'),
                        title: e.target.getAttribute('data-title'),
                        isbn: e.target.getAttribute('data-isbn'),
                        authorkey: e.target.getAttribute('data-author-key'),
                        authorname: e.target.getAttribute('data-author-name'),
                    };
                    ipcRenderer.send('open-reading-plan-window', bookData);
                });
            });
        });
}