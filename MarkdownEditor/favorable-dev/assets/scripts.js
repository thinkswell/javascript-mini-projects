const markdownContainer = document.getElementById('markdownContainer');
const listFormats = document.getElementById('listFormats');
const listVignette = document.getElementById('formatVignette');
const listNumeration = document.getElementById('formatNumeration');
const formatCoding = document.getElementById('formatCoding');
const formatURL = document.getElementById('formatURL');
const markdownInput = document.getElementById('markdownInput');
const toolbar = document.getElementById('toolbar');
const formats = document.getElementById('formats');
const heading = document.getElementById('heading');
const bolder = document.getElementById('bolder');
const italic = document.getElementById('italic');
const underline = document.getElementById('underline');
const attach = document.getElementById('attach');
const moreOptionsAttach = document.getElementById('moreOptionsAttach');
const fileUploader = document.getElementById('fileUploader');
const moreOptionsEnter = document.getElementById('moreOptionsEnter');
const enterBtn = document.getElementById('btnEnter');
const markdownPreview = document.getElementById('markdownPreview');
const btnClipboard = document.getElementById('copyToClipboard');
const openFileuploader = document.getElementById('openFileuploader');
const cleanLocalStorage = document.getElementById('cleanLocalStorage');

//* LocalStorage
const saved = localStorage.getItem('markdown_saved_text');

if (saved) {
    markdownInput.value = saved;
    markdownInput.dispatchEvent(new Event('input'));
}

function applyFormat(openingSymbol, closingSymbol) {
    closingSymbol = closingSymbol || openingSymbol;

    const start = markdownInput.selectionStart;
    const end = markdownInput.selectionEnd;
    let currentText = markdownInput.value;

    let cutText = currentText.substring(start, end);
    let textBefore = currentText.substring(0, start);
    let textAfter = currentText.substring(end);

    const textLeft = currentText.substring(start - openingSymbol.length, start);
    const textRight = currentText.substring(end, end + closingSymbol.length);

    if (textLeft === openingSymbol && textRight === closingSymbol) {
        
        let format = currentText.substring(0, start - openingSymbol.length) + cutText + currentText.substring(end + closingSymbol.length);

        markdownInput.value = format;
        markdownInput.focus();
        
        markdownInput.setSelectionRange(start - openingSymbol.length, end - openingSymbol.length);
        
    } else {
        let format = openingSymbol + cutText + closingSymbol;

        markdownInput.value = textBefore + format + textAfter;
        markdownInput.focus();

        if (start === end) {
            const cursorLocation = start + openingSymbol.length;
            markdownInput.setSelectionRange(cursorLocation, cursorLocation);
        } else {
            markdownInput.setSelectionRange(start + openingSymbol.length, end + openingSymbol.length);
        }
    }

    markdownInput.dispatchEvent(new Event('input'));
}

function applyHeading(level) {
    const start = markdownInput.selectionStart;
    const end = markdownInput.selectionEnd;
    let currentText = markdownInput.value;

    const symbol = '#'.repeat(level) + ' '; 

    let textSelected = currentText.substring(start, end);
    
    if (start === end) {
        let newText = currentText.substring(0, start) + symbol + currentText.substring(end);
        markdownInput.value = newText;
        markdownInput.focus();
        markdownInput.setSelectionRange(start + symbol.length, start + symbol.length);
    } else {
        let lines = textSelected.split('\n');
        let linesFormat = [];

        for (let i = 0; i < lines.length; i++) {
            if (lines[i].trim() !== '') {
                linesFormat.push(symbol + lines[i].trim());
            } else {
                linesFormat.push(lines[i]);
            }
        }

        let formattedText = linesFormat.join('\n');
        markdownInput.value = currentText.substring(0, start) + formattedText + currentText.substring(end);
        
        markdownInput.focus();
        markdownInput.setSelectionRange(start, start + formattedText.length);
    }

    markdownInput.dispatchEvent(new Event('input'));
}

function applyListFormat(symbol) {
    const start = markdownInput.selectionStart;
    const end = markdownInput.selectionEnd;
    let currentText = markdownInput.value;

    let cutText = currentText.substring(start, end);
    let lines = cutText.split('\n');

    let linesFormat = [];

    for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim() !== '') {
            linesFormat.push(symbol + lines[i]);
        } else {
            linesFormat.push(lines[i]);
        }
    }

    let formatText = linesFormat.join('\n');

    markdownInput.value = currentText.substring(0, start) + formatText + currentText.substring(end);

    markdownInput.dispatchEvent(new Event('input'));

    markdownInput.focus();
}

function applyNumeration() {
    const start = markdownInput.selectionStart;
    const end = markdownInput.selectionEnd;
    let currentText = markdownInput.value;

    let cutText = currentText.substring(start, end);
    let lines = cutText.split('\n');

    let linesFormat = [];
    let counter = 1;

    for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim() !== '') {
            linesFormat.push(counter + ". " + lines[i]);
            counter++;
        } else {
            linesFormat.push(lines[i]);
        }
    }

    let formatText = linesFormat.join('\n');
    markdownInput.value = currentText.substring(0, start) + formatText + currentText.substring(end);

    markdownInput.dispatchEvent(new Event('input'));
    markdownInput.focus();
}

function codeBlock() {
    const start = markdownInput.selectionStart;
    const end = markdownInput.selectionEnd;
    let currentText = markdownInput.value;

    let cutText = currentText.substring(start, end);
    let textBefore = currentText.substring(0, start);
    let textAfter = currentText.substring(end);

    let codeBlock = "```\n" + cutText + "\n```";

    markdownInput.value = textBefore + codeBlock + textAfter;

    markdownInput.dispatchEvent(new Event('input'));
    markdownInput.focus();

    const cursorLocation = start + 3;
    markdownInput.setSelectionRange(cursorLocation, cursorLocation);
}

function applyURL() {
    const start = markdownInput.selectionStart;
    const end = markdownInput.selectionEnd;
    let currentText = markdownInput.value;

    let cutText = currentText.substring(start, end);
    let textBefore = currentText.substring(0, start);
    let textAfter = currentText.substring(end);

    let URL = "[" + cutText + "](url)";

    markdownInput.value = textBefore + URL + textAfter;

    markdownInput.dispatchEvent(new Event('input'));
    markdownInput.focus();

    if (start === end) {
        const cursorLocation = start + 1;
        markdownInput.setSelectionRange(cursorLocation, cursorLocation);
    } else {
        const urlLocation = start + cutText.length + 3;
        markdownInput.setSelectionRange(urlLocation, urlLocation + 3);
    }
}

function togglePreview() {
    markdownPreview.hidden = !markdownPreview.hidden;
}

heading.addEventListener('change', (e) => {
    const level = parseInt(e.target.value);
    applyHeading(level);
});

bolder.addEventListener('click', () => {
    applyFormat('**');
});

italic.addEventListener('click', () => {
    applyFormat('*');
});

underline.addEventListener('click', () => {
    applyFormat('<u>', '</u>');
});

listVignette.addEventListener('click', () => {
    applyListFormat('- ');
});

listNumeration.addEventListener('click', () => {
    applyNumeration();
});

formatCoding.addEventListener('click', () => {
    codeBlock();
});

formatURL.addEventListener('click', () => {
    applyURL('[', ']');
});

markdownInput.addEventListener('input', () => { //* PREVIEW RENDER
    let render = markdownInput.value;
    let codingBlock = [];

    render = render.replace(/```(\w*)\n([\s\S]*?)```/g, (match, languaje, code) => {
        let codigoSeguro = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

        let claseLenguaje = languaje ? ` class="language-${languaje}"` : '';
        let htmlBlock = `<pre><code${claseLenguaje}>${codigoSeguro}</code></pre>`;

        codingBlock.push(htmlBlock);

        return `___CODING_BLOCK_${codingBlock.length - 1}___`;
    });

    render = render.replace(/(?:^|\n)((?:-\s+.*(?:\n|$))+)/g, (match, listContent) => {
        let items = listContent.trim().split('\n');
        
        let htmlItems = items.map(item => {
            let cleanText = item.replace(/^-\s+/, '');
            return `<li>${cleanText}</li>`;
        }).join('');
        
        return `\n<ul>${htmlItems}</ul>\n`;
    });

    render = render.replace(/^(#{1,6})\s+(.*)$/gm, (match, hashes, text) => {
        let level = hashes.length;
        return `<h${level}>${text}</h${level}>`;
    });

    render = render.replace(/\n/g, '<br>');
    render = render.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    render = render.replace(/^\s*-\s+(.*)$/gm, '<li>$1</li>');
    render = render.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
    render = render.replace(/\*(.*?)\*/g, '<em>$1</em>');
    render = render.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" style="max-width: 100%; border-radius: 8px; margin: 10px 0;" />');
    render = render.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    for (let i = 0; i < codingBlock.length; i++) {
        render = render.replace(`___CODING_BLOCK_${i}___`, codingBlock[i]);
    }

    markdownPreview.innerHTML = render;

    const draft = localStorage.setItem('markdown_saved_text', markdownInput.value);

});

async function copyToClipboard() {
    const currentText = markdownInput.value;

    if (!currentText) return;

    try {
        await navigator.clipboard.writeText(currentText);

        btnClipboard.textContent = 'Pasted to clipboard';

        setTimeout(() => {
            btnClipboard.textContent = 'Copy to clipboard';
        }, 2500);

    } catch (error) {
        console.error('Error:', error);
    }
}

btnClipboard.addEventListener('click', copyToClipboard);

enterBtn.addEventListener('click', togglePreview);

markdownInput.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        enterBtn.click();
    }
});

openFileuploader.addEventListener('click', () => {
    fileUploader.click();
});

fileUploader.addEventListener('change', (e) => {
    const file = e.target.files[0];

    if (file) {
        const tempURL = URL.createObjectURL(file);
        const fileName = file.name;

        let format = "";

        if (file.type.startsWith('image/')) {
            format = `![${fileName}](${tempURL})`;
        } else if (file.type.startsWith('video/')) {
            format = `<video src="${tempURL}" controls style="max-width:100%;"></video>`;
        }
        markdownInput.value += format;
        markdownInput.dispatchEvent(new Event('input'));
        markdownInput.focus();
    }
});

openFileuploader.addEventListener('click', () => {
    fileUploader.click();
});

document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'b') {
        bolder.click();
    } else if (e.ctrlKey && e.key === 'i') {
        italic.click();
    } else if (e.ctrlKey && e.key === 'u') {
        underline.click();
    }
});

cleanLocalStorage.addEventListener('click', () => {
    localStorage.removeItem('markdown_saved_text');
});