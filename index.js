// --- CONFIGURATION ET ETAT ---
let balance = parseFloat(localStorage.getItem('zemBalance')) || 0;
let transactions = JSON.parse(localStorage.getItem('zemTransactions')) || [];
const USER_PIN = "1234"; // Code de sécurité par défaut

// Éléments du DOM
const balanceEl = document.getElementById('balance');
const listEl = document.getElementById('transaction-list');

// Initialisation de l'affichage
updateUI();

// --- FONCTIONS PRINCIPALES ---

/**
 * Affiche la boîte de dialogue pour entrer le montant
 */
function showPrompt(type) {
    const amount = parseFloat(prompt(`Entrez le montant pour le ${type} (FCFA) :`));
    
    if (isNaN(amount) || amount <= 0) {
        alert("⚠️ Veuillez entrer un montant valide.");
        return;
    }

    if (type === 'Dépôt') {
        processDeposit(amount);
    } else if (type === 'Retrait') {
        processWithdraw(amount);
    }
}

/**
 * Gère les dépôts (Sans PIN, sans commission)
 */
function processDeposit(amount) {
    balance += amount;
    addTransaction('Dépôt', amount, 0);
    updateUI();
    alert(`✅ ${amount} FCFA déposés avec succès.`);
}

/**
 * Gère les retraits (Avec PIN et Commission de 1%)
 */
function processWithdraw(amount) {
    // 1. Vérification de sécurité
    const enteredPin = prompt("Sécurité : Entrez votre code PIN pour valider le retrait :");
    
    if (enteredPin === null) return; // Annulation

    if (enteredPin !== USER_PIN) {
        alert("❌ Code PIN incorrect. Opération annulée.");
        return;
    }

    // 2. Calcul des frais
    const commission = amount * 0.01; // Frais de 1%
    const totalDeduction = amount + commission;

    // 3. Vérification du solde
    if (totalDeduction > balance) {
        alert(`❌ Solde insuffisant.\nMontant: ${amount} F\nCommission (1%): ${commission} F\nTotal requis: ${totalDeduction} F`);
    } else {
        balance -= totalDeduction;
        addTransaction('Retrait', amount, commission);
        updateUI();
        alert(`💸 Retrait réussi !\n${amount} F remis.\nFrais de service : ${commission} F.`);
    }
}

/**
 * Enregistre la transaction dans l'historique et le stockage local
 */
function addTransaction(type, amount, fee) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR') + " à " + now.toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'});
    
    const entry = {
        id: "TRX-" + Math.floor(Math.random() * 1000000), // ID unique traçable
        type: type,
        amount: amount,
        fee: fee,
        newBalance: balance, // Trace du solde après opération
        date: dateStr
    };

    transactions.unshift(entry); // Ajouter en haut de liste
    if (transactions.length > 20) transactions.pop(); // Limite à 20 entrées
    
    // Sauvegarde permanente sur le téléphone
    localStorage.setItem('zemBalance', balance);
    localStorage.setItem('zemTransactions', JSON.stringify(transactions));
}

/**
 * Rafraîchit l'interface utilisateur
 */
function updateUI() {
    // Affichage du solde formaté
    balanceEl.innerText = `${balance.toLocaleString()} FCFA`;

    // Affichage de l'historique
    listEl.innerHTML = '';
    
    if (transactions.length === 0) {
        listEl.innerHTML = '<li class="empty-msg" style="text-align:center; padding:20px; color:#999;">Aucune transaction enregistrée</li>';
        return;
    }

    transactions.forEach(t => {
        const li = document.createElement('li');
        li.className = 'transaction-item';
        // Style flex vertical pour inclure les détails de traçabilité
        li.style.flexDirection = "column";
        li.style.alignItems = "flex-start";
        li.style.padding = "15px 0";

        const colorClass = t.type === 'Dépôt' ? 'type-depot' : 'type-retrait';
        
        li.innerHTML = `
            <div style="display:flex; justify-content:space-between; width:100%">
                <div>
                    <span class="${colorClass}">${t.type}</span>
                    <br><small style="color:#666">${t.date}</small>
                </div>
                <div style="text-align:right">
                    <strong style="font-size:1.1rem">${t.amount.toLocaleString()} F</strong>
                    ${t.fee > 0 ? `<br><small style="color:#d32f2f">Frais (1%): -${t.fee}F</small>` : ''}
                </div>
            </div>
            <div style="font-size: 0.65rem; color: #bbb; margin-top: 8px; border-top: 1px dashed #eee; width: 100%; pt: 5px;">
                REF: ${t.id} | SOLDE APRÈS : ${t.newBalance.toLocaleString()} FCFA
            </div>
        `;
        listEl.appendChild(li);
    });
}

/**
 * Réinitialisation (Optionnel)
 */
function clearHistory() {
    if(confirm("Voulez-vous vraiment supprimer tout l'historique ?")) {
        transactions = [];
        localStorage.setItem('zemTransactions', JSON.stringify(transactions));
        updateUI();
    }
}