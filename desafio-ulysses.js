const cards = Array.from(document.querySelectorAll('.quote-card'));
const previous = document.querySelector('#previous-quote');
const next = document.querySelector('#next-quote');
const status = document.querySelector('#share-status');
const shareLink = document.querySelector('#share-link');
let current = 0;

function renderCard() {
    const index = cards.findIndex(card => '#' + card.id === location.hash);
    current = Math.max(0, index);
    cards.forEach((card, position) => { card.hidden = position !== current; });
    previous.disabled = current === 0;
    next.disabled = current === cards.length - 1;
    status.textContent = '';
    shareLink.hidden = true;
}

function moveCard(offset) {
    const card = cards[current + offset];
    if (!card) return;
    history.pushState(null, '', '#' + card.id);
    renderCard();
    if (next.disabled) previous.focus();
    if (previous.disabled) next.focus();
}

async function share(includeQuote) {
    const url = new URL(location.href);
    url.hash = includeQuote ? cards[current].id : '';
    const title = document.title;
    const text = includeQuote ? cards[current].querySelector('blockquote').textContent : 'Você aceita o desafio?';
    try {
        if (navigator.share) {
            await navigator.share({ title, text, url: url.href });
            return;
        }
        await navigator.clipboard.writeText(url.href);
        status.textContent = 'Link copiado.';
    } catch (error) {
        if (error.name === 'AbortError') return;
        shareLink.value = url.href;
        shareLink.hidden = false;
        shareLink.select();
        status.textContent = 'Copie o link para compartilhar.';
    }
}

previous.addEventListener('click', () => moveCard(-1));
next.addEventListener('click', () => moveCard(1));
document.querySelector('#share-quote').addEventListener('click', () => share(true));
document.querySelector('#share-challenge').addEventListener('click', () => share(false));
window.addEventListener('hashchange', renderCard);
document.querySelector('.quote-controls').hidden = false;
renderCard();
