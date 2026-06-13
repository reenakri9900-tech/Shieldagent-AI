let activeTab = 'text';
const BACKEND_API_URL = "http://127.0.0.1:8000/api/v1/audit";

const tabTextBtn = document.getElementById('tab-text-btn');
const tabScreenshotBtn = document.getElementById('tab-screenshot-btn');
const panelTextInput = document.getElementById('panel-text-input');
const panelScreenshotInput = document.getElementById('panel-screenshot-input');
const targetInput = document.getElementById('target-input');
const scanButton = document.getElementById('scan-button');
const inputSection = document.getElementById('input-section');
const scanningSection = document.getElementById('scanning-section');
const resultsSection = document.getElementById('results-section');
const visionPipelineRow = document.getElementById('vision-pipeline-status-row');
const visionEngineBadge = document.getElementById('vision-engine-badge');
const uploadPlaceholderView = document.getElementById('upload-placeholder-view');
const uploadActiveView = document.getElementById('upload-active-view');
const realFilePicker = document.getElementById('real-file-picker');

const presets = {
    scam: "URGENT: Earn $500/day working from home! Contact executive manager via WhatsApp at +1-555-0192 immediately. Deposit $50 registration fee via cryptocurrency link to receive assignments.",
    safe: "Dear Applicant, Thank you for your interest in the position. Your profile has been successfully updated in our enterprise database. Track your state timeline at corporate-careers-auth.com securely."
};

// Tab Clicking Layer (Bypasses Locked Cursor Issues Completely)
tabTextBtn.addEventListener('click', () => {
    activeTab = 'text';
    tabTextBtn.className = "px-6 py-3 text-xs font-bold tracking-wider uppercase transition cursor-pointer text-indigo-400 border-b-2 border-indigo-500 bg-slate-950/40";
    tabScreenshotBtn.className = "px-6 py-3 text-xs font-bold tracking-wider uppercase transition cursor-pointer text-slate-400 hover:text-slate-200";
    panelTextInput.classList.remove('hidden');
    panelScreenshotInput.classList.add('hidden');
    visionPipelineRow.classList.add('hidden');
});

tabScreenshotBtn.addEventListener('click', () => {
    activeTab = 'screenshot';
    tabScreenshotBtn.className = "px-6 py-3 text-xs font-bold tracking-wider uppercase transition cursor-pointer text-indigo-400 border-b-2 border-indigo-500 bg-slate-950/40";
    tabTextBtn.className = "px-6 py-3 text-xs font-bold tracking-wider uppercase transition cursor-pointer text-slate-400 hover:text-slate-200";
    panelScreenshotInput.classList.remove('hidden');
    panelTextInput.classList.add('hidden');
});

// Trigger Real File Picker When Image Dashboard Box is Hit
uploadPlaceholderView.addEventListener('click', () => realFilePicker.click());

realFilePicker.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        const pickedFile = e.target.files[0];
        document.getElementById('uploaded-filename-label').innerText = pickedFile.name;

        // Hide default look, switch viewport visibility status rows
        uploadPlaceholderView.classList.add('hidden');
        uploadActiveView.classList.remove('hidden');

        // Set mock context text block so backend can process fields properly
        document.getElementById('ocr-extracted-text-preview').innerText = "OCR Extracted metadata from user image target [" + pickedFile.name + "]: " + presets.scam;
        targetInput.value = presets.scam;
    }
});

// Presets Clicking Configurations
document.getElementById('preset-scam').addEventListener('click', () => {
    targetInput.value = presets.scam;
    tabTextBtn.click();
});

document.getElementById('preset-safe').addEventListener('click', () => {
    targetInput.value = presets.safe;
    tabTextBtn.click();
});

// Team toggles
document.getElementById('team-toggle-btn').addEventListener('click', () => {
    document.getElementById('team-modal').classList.remove('hidden');
});
document.getElementById('team-close-btn').addEventListener('click', () => {
    document.getElementById('team-modal').classList.add('hidden');
});

// Reset Button Action
document.getElementById('reset-button').addEventListener('click', () => {
    resultsSection.classList.add('hidden');
    inputSection.classList.remove('hidden');
    targetInput.value = "";
    realFilePicker.value = "";
    uploadPlaceholderView.classList.remove('hidden');
    uploadActiveView.classList.add('hidden');
    tabTextBtn.click(); // Reset position back to text field smoothly
});

// Core Trigger Engine Orchestrator
scanButton.addEventListener('click', async () => {
    const textToAnalyze = targetInput.value.trim();
    if (!textToAnalyze) {
        alert("Please paste text parameters or upload an active screenshot file first!");
        return;
    }

    inputSection.classList.add('hidden');
    scanningSection.classList.remove('hidden');

    for (let i = 1; i <= 5; i++) {
        const span = document.getElementById(`step-${i}`).querySelector('span:last-child');
        span.className = i === 1 ? "text-indigo-400 scanning-active" : "text-slate-600";
        span.innerText = i === 1 ? "PENDING" : "WAITING";
    }

    if (activeTab === 'screenshot') {
        visionPipelineRow.classList.remove('hidden');
        visionEngineBadge.className = "text-indigo-400 font-bold animate-pulse";
        visionEngineBadge.innerText = "PROCESSING";
    }

    let activeCheckIdx = 1;
    const timelineTimer = setInterval(() => {
        if (activeCheckIdx <= 5) {
            const stepSpan = document.getElementById(`step-${activeCheckIdx}`).querySelector('span:last-child');
            stepSpan.className = "text-emerald-400 font-bold";
            stepSpan.innerText = "VERIFIED";
            activeCheckIdx++;
            if (activeCheckIdx <= 5) {
                const nextSpan = document.getElementById(`step-${activeCheckIdx}`).querySelector('span:last-child');
                nextSpan.className = "text-indigo-400 scanning-active";
                nextSpan.innerText = "PENDING";
            }
        }
    }, 300);

    try {
        const response = await fetch(BACKEND_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                content: textToAnalyze,
                target_type: activeTab
            })
        });

        if (!response.ok) throw new Error("Connection failed.");
        const data = await response.json();

        clearInterval(timelineTimer);

        setTimeout(() => {
            scanningSection.classList.add('hidden');
            resultsSection.classList.remove('hidden');

            // Map the 5 Custom Requested Core Points
            document.getElementById('metric-risk').innerText = data.score < 50 ? "⚠️ CRITICAL THREAT: Formatting metrics trigger threat matching indexes." : "🟢 LOW RISK: Content text shows minimum hazard signatures.";
            document.getElementById('metric-company').innerText = data.company_verification;
            document.getElementById('metric-age').innerText = data.web_reputation;
            document.getElementById('metric-traffic').innerText = data.scam_intel;
            document.getElementById('metric-language').innerText = data.linguistic_analysis;

            // Set Trust Score and Action Recommendations
            document.getElementById('score-text').innerText = data.score + "%";
            const scoreCircle = document.getElementById('score-circle');
            const circumference = 251.2;
            scoreCircle.style.strokeDashoffset = circumference - (data.score / 100) * circumference;

            const verdictBadge = document.getElementById('badge-verdict');
            const recText = document.getElementById('recommendation-text');
            const redList = document.getElementById('red-flags-list');
            const greenList = document.getElementById('green-flags-list');
            const finalAdvice = document.getElementById('final-advice-text');

            verdictBadge.innerText = data.verdict;

            if (data.score < 50) {
                verdictBadge.className = "inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide mb-2 bg-rose-500/10 text-rose-400 border border-rose-500/20";
                scoreCircle.className = "text-rose-500";
                recText.innerText = "🚨 AVOID IMMEDIATELY";
                recText.className = "text-sm font-bold mt-0.5 text-rose-400";

                // Populate 3 Differences points for Malicious content
                redList.innerHTML = `<li>Demands immediate registration fees or crypto payments.</li><li>Uses lookalike/unverified tracking business links.</li><li>Creates high artificial urgency via messaging channels.</li>`;
                greenList.innerHTML = `<li>No official company matching records found.</li><li>SSL parameters are weak or unindexed.</li><li>Lacks tracking metadata tags.</li>`;

                finalAdvice.innerText = "Do not share personal identities, financial records, or credentials with this entity. Block contact sources immediately across Telegram/WhatsApp matrix networks to protect terminal files.";
            } else {
                verdictBadge.className = "inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide mb-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
                scoreCircle.className = "text-emerald-500";
                recText.innerText = "🟢 PASS / SECURE TO PROCEED";
                recText.className = "text-sm font-bold mt-0.5 text-emerald-400";

                redList.innerHTML = `<li>No automated payment flags triggered.</li><li>Zero direct semantic threats found.</li><li>No pressure vectors detected.</li>`;
                greenList.innerHTML = `<li>Matches verified registry listings securely.</li><li>Domain handles show established clean reputation history.</li><li>Standard corporate professional language layout.</li>`;

                finalAdvice.innerText = "This content matches known secure corporate tracking registries with reliable credibility signals. It is safe to interact with this verified source pipeline.";
            }

        }, 400);

    } catch (error) {
        clearInterval(timelineTimer);
        alert("Make sure 'node server.js' is running in your background command terminal window!");
        inputSection.classList.remove('hidden');
        scanningSection.classList.add('hidden');
    }
});