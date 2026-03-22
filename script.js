// ====================================
// BACKEND CONFIGURATION (GOOGLE SHEETS)
// ====================================
// Replace this with your Google Apps Script Web App URL after deployment
const SHEETS_URL = "https://script.google.com/macros/s/REPLACE_WITH_YOUR_ID/exec";

// ====================================
// GLOBAL STATE
// ====================================
let currentPredictionData = null;

// ====================================
// DISTRICT CONSTITUENCY DATA
// ====================================
const districtMap = {
    "Ariyalur": ["Ariyalur", "Jayankondam"],
    "Chengalpattu": ["Tambaram", "Pallavaram", "Chengalpattu"],
    "Chennai": ["Kolathur", "Chepauk-Thiruvallikeni", "Anna Nagar"],
    "Coimbatore": ["Coimbatore North", "Coimbatore South", "Mettupalayam"],
    "Cuddalore": ["Cuddalore", "Chidambaram", "Neyveli"],
    "Dharmapuri": ["Dharmapuri", "Pennagaram", "Pappireddippatti"],
    "Dindigul": ["Dindigul", "Palani", "Oddanchatram"],
    "Erode": ["Erode East", "Erode West", "Gobichettipalayam"],
    "Kallakurichi": ["Kallakurichi", "Ulundurpettai", "Rishivandiyam"],
    "Kancheepuram": ["Kancheepuram", "Sriperumbudur", "Uthiramerur"],
    "Kanyakumari": ["Nagercoil", "Kanniyakumari", "Vilavancode"],
    "Karur": ["Karur", "Aravakkurichi", "Kulithalai"],
    "Krishnagiri": ["Krishnagiri", "Hosur", "Bargur"],
    "Madurai": ["Madurai West", "Madurai Central", "Melur"],
    "Mayiladuthurai": ["Mayiladuthurai", "Sirkazhi", "Poompuhar"],
    "Nagapattinam": ["Nagapattinam", "Vedaranyam", "Kilvelur"],
    "Namakkal": ["Namakkal", "Rasipuram", "Tiruchengodu"],
    "Nilgiris": ["Udhagamandalam", "Coonoor", "Gudalur"],
    "Perambalur": ["Perambalur", "Kunnam"],
    "Pudukkottai": ["Pudukkottai", "Aranthangi", "Viralimalai"],
    "Ramanathapuram": ["Ramanathapuram", "Paramakudi", "Mudukulathur"],
    "Ranipet": ["Ranipet", "Arakkonam", "Arcot"],
    "Salem": ["Edappadi", "Salem North", "Salem South"],
    "Sivagangai": ["Sivaganga", "Karaikudi", "Manamadurai"],
    "Tenkasi": ["Tenkasi", "Sankarankovil", "Kadayanallur"],
    "Thanjavur": ["Thanjavur", "Kumbakonam", "Pattukkottai"],
    "Theni": ["Bodinayakanur", "Andipatti", "Cumbum"],
    "Thoothukudi": ["Thoothukudi", "Kovilpatti", "Tiruchendur"],
    "Tiruchirappalli": ["Tiruchirappalli West", "Tiruchirappalli East", "Srirangam"],
    "Tirunelveli": ["Tirunelveli", "Ambasamudram", "Palayamkottai"],
    "Tirupathur": ["Tirupathur", "Vaniyambadi", "Ambur"],
    "Tiruppur": ["Tiruppur North", "Tiruppur South", "Dharapuram"],
    "Tiruvallur": ["Tiruvallur", "Avadi", "Ponneri"],
    "Tiruvannamalai": ["Tiruvannamalai", "Arani", "Cheyyar"],
    "Tiruvarur": ["Tiruvarur", "Mannargudi", "Thiruthuraipoondi"],
    "Vellore": ["Vellore", "Katpadi", "Gudiyatham"],
    "Viluppuram": ["Viluppuram", "Tindivanam", "Gingee"],
    "Virudhunagar": ["Virudhunagar", "Sivakasi", "Rajapalayam"]
};

// ====================================
// DISPLAY NAMES
// ====================================
const leaderNames = {
    udhayanidhi: "Udhayanidhi Stalin", vijay: "Actor Vijay",
    seeman: "Seeman", nainar: "Nainar Nagendiran",
    premalatha: "Premalatha Vijayakanth"
};
const leaderKeys = ['udhayanidhi', 'vijay', 'seeman', 'nainar', 'premalatha'];
const frontMap = { "DMK": "DMK Front", "ADMK": "ADMK Front", "TVK": "TVK", "NTK": "NTK", "OTH": "Others" };

// ====================================
// PAGE NAVIGATION
// ====================================
function goToPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ====================================
// PAGE 1 → START GAME
// ====================================
function startGame() {
    const name = document.getElementById('participant-name').value.trim();
    const district = document.getElementById('native-district').value;
    if (!name || !district) {
        alert("Please enter your name and select your native district to start!");
        return;
    }
    document.getElementById('display-district').innerText = district;
    renderDistrictQuestions(district);
    goToPage('page-seats');
}

function renderDistrictQuestions(district) {
    const container = document.getElementById('district-questions-container');
    container.innerHTML = '';
    const constituencies = districtMap[district] || [];
    
    const marginOptions = `
        <option value="" disabled selected>Vote margin?</option>
        <option value="0-3000">0 to 3000</option>
        <option value="3001-8000">3001 to 8000</option>
        <option value="8001-17000">8001 to 17000</option>
        <option value="17001+">17001 and above</option>
    `;

    const frontOptions = `
        <option value="" disabled selected>Who is winning?</option>
        <option value="DMK">DMK Front</option>
        <option value="ADMK">ADMK Front</option>
        <option value="TVK">TVK</option>
        <option value="NTK">NTK</option>
        <option value="OTH">Others</option>
    `;

    const dynamicKeys = ['dist-q1', 'dist-q2', 'dist-q3'];
    constituencies.forEach((name, index) => {
        const key = dynamicKeys[index];
        const wikiLink = `https://en.wikipedia.org/wiki/${encodeURIComponent(name.replace(' ', '_'))}_Assembly_constituency`;
        const card = document.createElement('div');
        card.className = 'constituency-card';
        card.innerHTML = `
            <p class="leader-name">
                ${name} Constituency 
                <a href="${wikiLink}" target="_blank" class="footnote" style="margin-left:10px; text-decoration:underline;">(History)</a>
            </p>
            <div class="constituency-row">
                <select id="${key}-winner">${frontOptions}</select>
                <select id="${key}-margin">${marginOptions}</select>
            </div>
        `;
        container.appendChild(card);
    });
}

// ====================================
// PAGE 2 → NEXT (with validation)
// ====================================
function goToPageSeatsNext() {
    const dmkStr = document.getElementById('dmk').value;
    const admkStr = document.getElementById('admk').value;
    const tvkStr = document.getElementById('tvk').value;
    const ntkStr = document.getElementById('ntk-seats').value;
    
    const bjpStr = document.getElementById('bjp-seats').value;
    const incStr = document.getElementById('inc-seats').value;
    const pmkStr = document.getElementById('pmk-seats').value;

    const dmkPctStr = document.getElementById('dmk-pct').value;
    const admkPctStr = document.getElementById('admk-pct').value;
    const tvkPctStr = document.getElementById('tvk-pct').value;
    const ntkPctStr = document.getElementById('ntk-pct').value;

    if (!dmkStr || !admkStr || !tvkStr || !ntkStr || !bjpStr || !incStr || !pmkStr || !dmkPctStr || !admkPctStr || !tvkPctStr || !ntkPctStr) {
        alert("All predictions on this page are mandatory!"); return;
    }

    const allianceSeats = {
        dmk: parseInt(dmkStr) || 0,
        admk: parseInt(admkStr) || 0,
        tvk: parseInt(tvkStr) || 0,
        ntk: parseInt(ntkStr) || 0
    };

    const individualSeats = {
        bjp: parseInt(bjpStr) || 0,
        inc: parseInt(incStr) || 0,
        pmk: parseInt(pmkStr) || 0
    };

    const pctPreds = {
        dmk: parseFloat(dmkPctStr) || 0,
        admk: parseFloat(admkPctStr) || 0,
        tvk: parseFloat(tvkPctStr) || 0,
        ntk: parseFloat(ntkPctStr) || 0
    };

    if (individualSeats.bjp > 29) { alert("BJP seats cannot exceed 29!"); return; }
    if (individualSeats.inc > 28) { alert("INC seats cannot exceed 28!"); return; }
    if (individualSeats.pmk > 18) { alert("PMK seats cannot exceed 18!"); return; }
    if (individualSeats.inc > allianceSeats.dmk) { alert("INC seats cannot exceed DMK front total!"); return; }
    
    const totalAlliances = allianceSeats.dmk + allianceSeats.admk + allianceSeats.tvk + allianceSeats.ntk;
    if (totalAlliances > 234) { alert(`Total alliance seats (${totalAlliances}) exceed 234!`); return; }

    const totalPct = pctPreds.dmk + pctPreds.admk + pctPreds.tvk + pctPreds.ntk;
    if (totalPct > 100) { alert(`Total vote % (${totalPct}%) exceeds 100%!`); return; }

    goToPage('page-constituency');
}

// ====================================
// PAGE 3 → REVIEW
// ====================================
function goToReview() {
    const district = document.getElementById('native-district').value;
    const constituencies = districtMap[district] || [];
    
    const allianceSeats = {
        dmk: parseInt(document.getElementById('dmk').value) || 0,
        admk: parseInt(document.getElementById('admk').value) || 0,
        tvk: parseInt(document.getElementById('tvk').value) || 0,
        ntk: parseInt(document.getElementById('ntk-seats').value) || 0
    };
    const individualSeats = {
        bjp: parseInt(document.getElementById('bjp-seats').value) || 0,
        inc: parseInt(document.getElementById('inc-seats').value) || 0,
        pmk: parseInt(document.getElementById('pmk-seats').value) || 0
    };
    const pctPreds = {
        dmk: parseFloat(document.getElementById('dmk-pct').value) || 0,
        admk: parseFloat(document.getElementById('admk-pct').value) || 0,
        tvk: parseFloat(document.getElementById('tvk-pct').value) || 0,
        ntk: parseFloat(document.getElementById('ntk-pct').value) || 0
    };
    const leaderPreds = {};
    leaderKeys.forEach(key => {
        leaderPreds[key] = {
            result: document.getElementById(`${key}-result`).value,
            margin: document.getElementById(`${key}-margin`).value,
        };
    });

    const distPreds = [];
    const dynamicKeys = ['dist-q1', 'dist-q2', 'dist-q3'];
    for (let i = 0; i < constituencies.length; i++) {
        const winner = document.getElementById(`${dynamicKeys[i]}-winner`).value;
        const margin = document.getElementById(`${dynamicKeys[i]}-margin`).value;
        if (!winner || !margin) {
            alert(`Please complete prediction for ${constituencies[i]} Constituency!`); return;
        }
        distPreds.push({ name: constituencies[i], winner, margin });
    }

    for (const k of leaderKeys) {
        if (!leaderPreds[k].result || !leaderPreds[k].margin) {
            alert(`Please complete prediction for ${leaderNames[k]}!`); return;
        }
    }

    const ownMajority = document.getElementById('own-majority').value;
    if (!ownMajority) {
        alert("The final question is mandatory!"); return;
    }

    const hasSingleMajority = (allianceSeats.dmk >= 118 || allianceSeats.admk >= 118 || allianceSeats.tvk >= 118 || allianceSeats.ntk >= 118);
    if (hasSingleMajority && ownMajority === "No") {
        alert("Mismatch: You have 118+ for a front but marked single party majority as No."); return;
    }

    currentPredictionData = {
        name: document.getElementById('participant-name').value.trim(),
        district,
        timestamp: new Date().toLocaleString(),
        alliances: allianceSeats,
        parties: individualSeats,
        votePct: pctPreds,
        leaders: leaderPreds,
        districtConstituencies: distPreds,
        ownMajority: ownMajority
    };

    renderReview('review-tables');
    goToPage('page-review');
}

function renderReview(containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    const d = currentPredictionData;

    const table1 = document.createElement('table');
    table1.className = 'review-table';
    table1.innerHTML = `
        <thead><tr><th colspan="2">Political Alliances & Vote %</th></tr></thead>
        <tbody>
            <tr><td class="label">Name / District</td><td class="value">${d.name} (${d.district})</td></tr>
            <tr style="background: rgba(139,92,246,0.1)"><td colspan="2" style="font-weight:700; text-align:center;">Seats Prediction</td></tr>
            <tr><td class="label">DMK Front</td><td class="value">${d.alliances.dmk}</td></tr>
            <tr><td class="label">ADMK Front</td><td class="value">${d.alliances.admk}</td></tr>
            <tr><td class="label">TVK</td><td class="value">${d.alliances.tvk}</td></tr>
            <tr><td class="label">NTK</td><td class="value">${d.alliances.ntk}</td></tr>
            <tr style="background: rgba(139,92,246,0.1)"><td colspan="2" style="font-weight:700; text-align:center;">Vote Share %</td></tr>
            <tr><td class="label">DMK Front</td><td class="value">${d.votePct.dmk}%</td></tr>
            <tr><td class="label">ADMK Front</td><td class="value">${d.votePct.admk}%</td></tr>
            <tr><td class="label">TVK Front</td><td class="value">${d.votePct.tvk}%</td></tr>
            <tr><td class="label">NTK</td><td class="value">${d.votePct.ntk}%</td></tr>
        </tbody>
    `;

    const table2 = document.createElement('table');
    table2.className = 'review-table';
    
    let partyRows = '';
    partyRows += `<tr><td class="label">BJP Seats</td><td class="value">${d.parties.bjp}</td></tr>`;
    partyRows += `<tr><td class="label">INC Seats</td><td class="value">${d.parties.inc}</td></tr>`;
    partyRows += `<tr><td class="label">PMK Seats</td><td class="value">${d.parties.pmk}</td></tr>`;

    let leaderRows = '';
    leaderKeys.forEach(k => {
        const wl = d.leaders[k].result === 'W' ? 'Win' : 'Lose';
        const m = d.leaders[k].margin.replace('-', ' to ').replace('+', '+');
        leaderRows += `<tr><td class="label">${leaderNames[k]}</td><td class="value">${wl} (${m})</td></tr>`;
    });

    let districtRows = '';
    d.districtConstituencies.forEach(c => {
        const w = frontMap[c.winner] || "Other";
        const m = c.margin.replace('-', ' to ').replace('+', '+');
        districtRows += `<tr><td class="label">${c.name}</td><td class="value">${w} (${m})</td></tr>`;
    });

    table2.innerHTML = `
        <thead><tr><th colspan="2">Parties, Leaders & Districts</th></tr></thead>
        <tbody>
            <tr style="background: rgba(139,92,246,0.1)"><td colspan="2" style="font-weight:700; text-align:center;">Individual Parties</td></tr>
            ${partyRows}
            <tr style="background: rgba(139,92,246,0.1)"><td colspan="2" style="font-weight:700; text-align:center;">Key Leaders</td></tr>
            ${leaderRows}
            <tr style="background: rgba(139,92,246,0.1)"><td colspan="2" style="font-weight:700; text-align:center;">District Insights</td></tr>
            ${districtRows}
            <tr><td class="label">Single Party Govt?</td><td class="value">${d.ownMajority}</td></tr>
        </tbody>
    `;

    container.appendChild(table1);
    container.appendChild(table2);
}

// ====================================
// PAGE 4 → SUBMIT TO GOOGLE SHEETS
// ====================================
async function submitQuiz() {
    if (!currentPredictionData) return;
    const btn = document.querySelector('#page-review .nav-buttons button:last-child');
    const originalText = btn.innerText;
    btn.disabled = true; btn.innerText = 'Sending to Sheets...';

    // 1. Save Locally
    const all = JSON.parse(localStorage.getItem('tn_quiz_participants') || '[]');
    all.push({ ...currentPredictionData, id: 'LOCAL_' + Date.now() });
    localStorage.setItem('tn_quiz_participants', JSON.stringify(all));

    // 2. Submit to Google Sheets (Web App)
    try {
        if (SHEETS_URL && !SHEETS_URL.includes("REPLACE_WITH_YOUR_ID")) {
            const response = await fetch(SHEETS_URL, {
                method: 'POST',
                mode: 'no-cors', // Apps Script requires no-cors for simple redirects
                cache: 'no-cache',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(currentPredictionData)
            });
            console.log("Sheet submission sent.");
        } else {
            console.warn("SHEETS_URL not configured. Data saved locally only.");
        }
    } catch (err) {
        console.error("Submission failed:", err);
    }

    showThankYou(currentPredictionData.name, currentPredictionData);
}

function showThankYou(name, data) {
    document.getElementById('thankyou-name').innerText = name;
    renderReview('prediction-summary-tables');
    goToPage('page-thankyou');
}

function playAgain() {
    location.reload(); 
}
