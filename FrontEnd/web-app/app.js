const API_URL = 'http://localhost:9811/api/email/generate';

const replyForm = document.getElementById('replyForm');
const emailContentInput = document.getElementById('emailContent');
const toneSelect = document.getElementById('toneSelect');
const generateBtn = document.getElementById('generateBtn');
const btnSpinner = document.getElementById('btnSpinner');
const btnLabel = document.getElementById('btnLabel');
const errorMsg = document.getElementById('errorMsg');
const resultSection = document.getElementById('resultSection');
const generatedReplyInput = document.getElementById('generatedReply');
const copyBtn = document.getElementById('copyBtn');

let isLoading = false;

function autoResizeTextarea(textarea) {
    if (!textarea || textarea.offsetParent === null) {
        return;
    }
    const styles = window.getComputedStyle(textarea);
    const borderHeight = parseFloat(styles.borderTopWidth) + parseFloat(styles.borderBottomWidth);
    const maxHeight = parseFloat(styles.maxHeight);

    textarea.style.height = 'auto';
    const targetHeight = textarea.scrollHeight + borderHeight;
    if (Number.isFinite(maxHeight) && targetHeight > maxHeight) {
        textarea.style.height = `${maxHeight}px`;
        textarea.style.overflowY = 'auto';
    } else {
        textarea.style.height = `${targetHeight}px`;
        textarea.style.overflowY = 'hidden';
    }
}

function updateButtonState() {
    generateBtn.disabled = isLoading || !emailContentInput.value.trim();
    btnSpinner.hidden = !isLoading;
    btnLabel.textContent = isLoading ? 'Generating...' : 'Generate Reply';
}

function showError(message) {
    if (message) {
        errorMsg.textContent = message;
        errorMsg.hidden = false;
    } else {
        errorMsg.textContent = '';
        errorMsg.hidden = true;
    }
}

emailContentInput.addEventListener('input', () => {
    autoResizeTextarea(emailContentInput);
    updateButtonState();
});

window.addEventListener('resize', () => {
    autoResizeTextarea(emailContentInput);
    if (!resultSection.hidden) {
        autoResizeTextarea(generatedReplyInput);
    }
});

replyForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const emailContent = emailContentInput.value.trim();
    if (!emailContent || isLoading) {
        return;
    }

    isLoading = true;
    updateButtonState();
    showError('');

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                emailContent,
                tone: toneSelect.value
            })
        });

        const text = await response.text();
        if (!response.ok) {
            throw new Error(text || `Request failed with status ${response.status}`);
        }

        generatedReplyInput.value = text;
        resultSection.hidden = false;
        autoResizeTextarea(generatedReplyInput);
    } catch (error) {
        console.error(error);
        showError(error.message || 'Failed to generate email reply. Please try again.');
    } finally {
        isLoading = false;
        updateButtonState();
    }
});

copyBtn.addEventListener('click', async () => {
    const replyText = generatedReplyInput.value;
    if (!replyText) {
        return;
    }
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(replyText);
        } else {
            const prevScrollTop = generatedReplyInput.scrollTop;
            generatedReplyInput.select();
            document.execCommand('copy');
            generatedReplyInput.setSelectionRange(0, 0);
            generatedReplyInput.scrollTop = prevScrollTop;
        }
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
            copyBtn.textContent = 'Copy to Clipboard';
        }, 1800);
    } catch (error) {
        console.error(error);
        showError('Unable to copy to clipboard.');
    }
});

autoResizeTextarea(emailContentInput);
updateButtonState();
