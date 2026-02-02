/**
 * Gmail Conversations Exporter - Popup Script
 * Handles the extension popup functionality
 */

document.addEventListener('DOMContentLoaded', async () => {
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');
  const helpLink = document.getElementById('help-link');

  // Check if we're on Gmail
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (tab && tab.url && tab.url.includes('mail.google.com')) {
      statusDot.classList.remove('inactive');
      statusText.textContent = 'Actif sur Gmail';
    } else {
      statusDot.classList.add('inactive');
      statusText.textContent = 'Ouvrez Gmail pour utiliser l\'extension';
    }
  } catch (error) {
    console.error('Error checking tab:', error);
    statusDot.classList.add('inactive');
    statusText.textContent = 'Erreur de vérification';
  }

  // Help link handler
  helpLink.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: chrome.runtime.getURL('docs/README.md') });
  });
});
