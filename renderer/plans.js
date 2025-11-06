const { ipcRenderer } = require('electron');
const plansListDiv = document.getElementById('plans-list');

function loadAndRenderPlans() {
    ipcRenderer.send('load-plans');
}

ipcRenderer.on('plans-data', (event, plans) => {
    if (!plans || plans.length === 0) {
        return;
    }

    let plansHTML = '';
    plans.forEach((plan, index) => {
        plansHTML += `
            <div class="plan-card" data-index="${index}">
                <h3>${plan.booktitle} by ${plan.bookauthor}</h3>
                <p><strong>Date:</strong> ${plan.plandate}</p>
                <p><strong>Plan Details:</strong> ${plan.plandetails}</p>
                <div class="actions">
                    <button class="edit-btn" data-index="${index}">✏️ Edit</button>
                    <button class="delete-btn" data-index="${index}">🗑️ Delete</button>
                </div>
            </div>
        `;
    });

    plansListDiv.innerHTML = plansHTML;
    
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            if (confirm(`Are you sure you want to delete the plan for "${plans[index].booktitle}"?`)) {
                ipcRenderer.send('delete-plan', index);
            }
        });
    });

    document.querySelectorAll('.edit-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            ipcRenderer.send('open-edit-plan-window', { plan: plans[index], index: index });
        });
    });
});

ipcRenderer.on('plans-updated-success', () => {
    loadAndRenderPlans();
});

loadAndRenderPlans();