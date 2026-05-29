// File: public/js/app.js

// Card number auto-formatting (adds spaces)
document.getElementById('cardNumber').addEventListener('input', function (e) {
    let target = e.target;
    let position = target.selectionEnd;
    let length = target.value.length;
    
    target.value = target.value.replace(/[^\d]/g, '').replace(/(.{4})/g, '$1 ').trim();
    
    // Adjust cursor position after formatting
    target.selectionEnd = position += ((target.value.charAt(position - 1) === ' ' && target.value.charAt(length - 1) === ' ' && length !== target.value.length) ? 1 : 0);
});

document.getElementById('analyzeForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = document.getElementById('submitBtn');
    const loading = document.getElementById('loadingState');
    const results = document.getElementById('resultsContent');
    const emptyState = document.getElementById('emptyState');

    // Prepare payload
    const payload = {
        cardNumber: document.getElementById('cardNumber').value,
        amount: document.getElementById('amount').value,
        category: document.getElementById('category').value,
        zipCode: document.getElementById('zipCode').value
    };

    // UI Updates
    btn.disabled = true;
    btn.innerText = "Analyzing...";
    emptyState.classList.add('hidden');
    results.classList.add('hidden');
    loading.classList.remove('hidden');

    try {
        // Send to our Node.js backend
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error("Server Error");

        const data = await response.json();
        
        // Render Results
        renderResults(data);

    } catch (error) {
        alert("Failed to connect to the backend. Is the Node server running?");
        console.error(error);
        emptyState.classList.remove('hidden');
    } finally {
        loading.classList.add('hidden');
        btn.disabled = false;
        btn.innerText = "Run Analysis";
    }
});

function renderResults(data) {
    const results = document.getElementById('resultsContent');
    const banner = document.getElementById('verdictBanner');
    
    // Reset banner classes
    banner.className = 'verdict-banner';
    
    document.getElementById('verdictText').innerText = data.verdict;
    document.getElementById('scoreText').innerText = data.riskScore;
    
    // Apply styling based on verdict
    if (data.verdict === 'SAFE') banner.classList.add('safe');
    else if (data.verdict === 'SUSPICIOUS') banner.classList.add('suspicious');
    else banner.classList.add('fraud');

    // Render lists
    document.getElementById('flagsList').innerHTML = data.flags.map(f => `<li>${f}</li>`).join('');
    document.getElementById('safeList').innerHTML = data.safeSignals.map(s => `<li>${s}</li>`).join('');

    results.classList.remove('hidden');
}