/**
 * Gmail Conversations Exporter - Content Script
 * Handles detection of selected conversations and export functionality
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    BUTTON_ID: 'gmail-export-btn',
    OBSERVER_DEBOUNCE: 300,
    SELECTORS: {
      // Gmail checkbox selectors (multiple patterns for robustness)
      CHECKBOX_CHECKED: 'tr.x7[role="row"] td.xY div[role="checkbox"][aria-checked="true"]',
      CHECKBOX_ROW: 'tr.x7[role="row"]',
      TOOLBAR: 'div.G-atb[gh="tm"]',
      TOOLBAR_FALLBACK: 'div[gh="tm"]',
      MESSAGE_LIST: 'div[role="tabpanel"]',
      // Conversation view selectors
      CONVERSATION_SUBJECT: 'h2[data-thread-perm-id]',
      MESSAGE_CONTAINER: 'div[data-message-id]',
      SENDER: 'span[email]',
      DATE: 'span[data-hovercard-owner-id] span',
      BODY: 'div[data-message-id] div.a3s',
    },
    EXPORT_FILENAME_PREFIX: 'gmail_export_'
  };

  // State management
  let state = {
    selectedCount: 0,
    isProcessing: false,
    exportButton: null,
    observer: null,
    debounceTimer: null
  };

  /**
   * Initialize the extension
   */
  function init() {
    console.log('[Gmail Exporter] Initializing...');
    
    // Wait for Gmail to fully load
    waitForGmail()
      .then(() => {
        console.log('[Gmail Exporter] Gmail detected, setting up...');
        createExportButton();
        setupSelectionObserver();
        updateSelectionState();
      })
      .catch(err => {
        console.error('[Gmail Exporter] Failed to initialize:', err);
      });
  }

  /**
   * Wait for Gmail interface to be ready
   */
  function waitForGmail() {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      const maxAttempts = 50;
      
      const checkGmail = () => {
        attempts++;
        const toolbar = document.querySelector(CONFIG.SELECTORS.TOOLBAR) || 
                        document.querySelector(CONFIG.SELECTORS.TOOLBAR_FALLBACK);
        
        if (toolbar) {
          resolve(toolbar);
        } else if (attempts >= maxAttempts) {
          reject(new Error('Gmail interface not found'));
        } else {
          setTimeout(checkGmail, 200);
        }
      };
      
      checkGmail();
    });
  }

  /**
   * Create and inject the export button into Gmail toolbar
   */
  function createExportButton() {
    // Remove existing button if present
    const existingBtn = document.getElementById(CONFIG.BUTTON_ID);
    if (existingBtn) {
      existingBtn.remove();
    }

    // Create button container
    const buttonContainer = document.createElement('div');
    buttonContainer.className = 'gmail-export-container G-Ni J-J5-Ji';
    
    // Create button with Gmail-style SVG icon
    const button = document.createElement('button');
    button.id = CONFIG.BUTTON_ID;
    button.className = 'gmail-export-btn';
    button.disabled = true;
    button.setAttribute('aria-label', 'Exporter les conversations sélectionnées');
    button.setAttribute('data-tooltip', 'Exporter');
    button.innerHTML = `
      <span class="gmail-export-icon">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"></path>
        </svg>
      </span>
      <span class="gmail-export-text">Exporter</span>
      <span class="gmail-export-count">(0)</span>
    `;
    
    button.addEventListener('click', handleExportClick);
    
    buttonContainer.appendChild(button);
    state.exportButton = button;

    // Insert into toolbar
    insertButtonIntoToolbar(buttonContainer);
  }

  /**
   * Find the best location to insert the button in Gmail toolbar
   */
  function insertButtonIntoToolbar(buttonContainer) {
    const toolbar = document.querySelector(CONFIG.SELECTORS.TOOLBAR) || 
                    document.querySelector(CONFIG.SELECTORS.TOOLBAR_FALLBACK);
    
    if (toolbar) {
      // Try to find a good insertion point
      const firstChild = toolbar.firstChild;
      if (firstChild) {
        toolbar.insertBefore(buttonContainer, firstChild.nextSibling);
      } else {
        toolbar.appendChild(buttonContainer);
      }
      console.log('[Gmail Exporter] Button inserted into toolbar');
    } else {
      console.warn('[Gmail Exporter] Toolbar not found, retrying...');
      setTimeout(() => insertButtonIntoToolbar(buttonContainer), 1000);
    }
  }

  /**
   * Setup MutationObserver to detect selection changes
   */
  function setupSelectionObserver() {
    if (state.observer) {
      state.observer.disconnect();
    }

    state.observer = new MutationObserver((mutations) => {
      // Debounce the updates
      clearTimeout(state.debounceTimer);
      state.debounceTimer = setTimeout(() => {
        updateSelectionState();
        ensureButtonExists();
      }, CONFIG.OBSERVER_DEBOUNCE);
    });

    // Observe the entire document for Gmail's dynamic changes
    state.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-checked', 'class']
    });

    console.log('[Gmail Exporter] Selection observer started');
  }

  /**
   * Ensure button exists (Gmail can re-render the toolbar)
   */
  function ensureButtonExists() {
    if (!document.getElementById(CONFIG.BUTTON_ID)) {
      createExportButton();
      updateButtonState();
    }
  }

  /**
   * Update the selection state by counting checked conversations
   */
  function updateSelectionState() {
    const selectedRows = getSelectedRows();
    state.selectedCount = selectedRows.length;
    updateButtonState();
  }

  /**
   * Get all currently selected rows in Gmail
   */
  function getSelectedRows() {
    // Multiple selectors for different Gmail views
    const selectors = [
      'tr[role="row"] div[role="checkbox"][aria-checked="true"]',
      'tr.x7 div[role="checkbox"][aria-checked="true"]',
      'div[role="listitem"] div[role="checkbox"][aria-checked="true"]'
    ];

    let selectedElements = [];
    
    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        selectedElements = Array.from(elements);
        break;
      }
    }

    return selectedElements;
  }

  /**
   * Update the export button state based on selection
   */
  function updateButtonState() {
    if (!state.exportButton) return;

    const countSpan = state.exportButton.querySelector('.gmail-export-count');
    if (countSpan) {
      countSpan.textContent = `(${state.selectedCount})`;
    }

    if (state.selectedCount > 0 && !state.isProcessing) {
      state.exportButton.disabled = false;
      state.exportButton.classList.add('active');
    } else {
      state.exportButton.disabled = true;
      state.exportButton.classList.remove('active');
    }
  }

  /**
   * Handle export button click
   */
  async function handleExportClick(e) {
    e.preventDefault();
    e.stopPropagation();

    if (state.isProcessing || state.selectedCount === 0) return;

    state.isProcessing = true;
    updateButtonUI('processing');

    try {
      const conversations = await extractSelectedConversations();
      
      if (conversations.length === 0) {
        throw new Error('Aucune conversation n\'a pu être extraite');
      }

      const exportContent = formatExportContent(conversations);
      downloadExport(exportContent);
      
      updateButtonUI('success');
      showNotification('success', `${conversations.length} conversation(s) exportée(s) avec succès`);
    } catch (error) {
      console.error('[Gmail Exporter] Export error:', error);
      updateButtonUI('error');
      showNotification('error', `Erreur: ${error.message}`);
    } finally {
      setTimeout(() => {
        state.isProcessing = false;
        updateButtonUI('normal');
        updateButtonState();
      }, 2000);
    }
  }

  /**
   * Update button UI based on state
   */
  function updateButtonUI(status) {
    if (!state.exportButton) return;

    const textSpan = state.exportButton.querySelector('.gmail-export-text');
    const iconSpan = state.exportButton.querySelector('.gmail-export-icon');
    
    state.exportButton.classList.remove('processing', 'success', 'error');

    // SVG icons matching Gmail's style
    const icons = {
      download: '<svg viewBox="0 0 24 24" focusable="false"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"></path></svg>',
      loading: '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"></path></svg>',
      success: '<svg viewBox="0 0 24 24" focusable="false"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"></path></svg>',
      error: '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path></svg>'
    };

    switch (status) {
      case 'processing':
        state.exportButton.classList.add('processing');
        state.exportButton.disabled = true;
        if (textSpan) textSpan.textContent = 'Export...';
        if (iconSpan) iconSpan.innerHTML = icons.loading;
        break;
      case 'success':
        state.exportButton.classList.add('success');
        if (textSpan) textSpan.textContent = 'Exporté';
        if (iconSpan) iconSpan.innerHTML = icons.success;
        break;
      case 'error':
        state.exportButton.classList.add('error');
        if (textSpan) textSpan.textContent = 'Erreur';
        if (iconSpan) iconSpan.innerHTML = icons.error;
        break;
      default:
        if (textSpan) textSpan.textContent = 'Exporter';
        if (iconSpan) iconSpan.innerHTML = icons.download;
        break;
    }
  }

  /**
   * Extract data from selected conversations by opening each one
   */
  async function extractSelectedConversations() {
    const selectedCheckboxes = getSelectedRows();
    const conversations = [];
    const totalCount = selectedCheckboxes.length;

    // Store current URL to return to it later
    const originalUrl = window.location.href;

    for (let i = 0; i < selectedCheckboxes.length; i++) {
      const checkbox = selectedCheckboxes[i];
      
      try {
        const row = checkbox.closest('tr[role="row"]') || checkbox.closest('div[role="listitem"]');
        if (!row) continue;

        // Update progress in button
        updateButtonProgress(i + 1, totalCount);

        // Get basic info from row first
        const basicInfo = extractBasicInfoFromRow(row);

        // Click on the row to open the conversation
        const clickableElement = row.querySelector('td.xY') || 
                                  row.querySelector('span.bog') ||
                                  row.querySelector('td:nth-child(4)') ||
                                  row;
        
        if (clickableElement) {
          clickableElement.click();
          
          // Wait for conversation to load
          await waitForConversationView();
          
          // Extract full conversation data
          const conversationData = await extractFullConversation(basicInfo);
          
          if (conversationData && conversationData.messages.length > 0) {
            conversations.push(conversationData);
          }
          
          // Go back to the list
          await navigateBack();
          
          // Wait for the list to reload and checkboxes to be available
          await waitForListView();
          
          // Small delay between conversations
          await sleep(300);
        }
      } catch (err) {
        console.warn('[Gmail Exporter] Error extracting conversation:', err);
      }
    }

    return conversations;
  }

  /**
   * Update button to show progress
   */
  function updateButtonProgress(current, total) {
    if (!state.exportButton) return;
    const textSpan = state.exportButton.querySelector('.gmail-export-text');
    if (textSpan) {
      textSpan.textContent = `${current}/${total}...`;
    }
  }

  /**
   * Sleep utility
   */
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Wait for conversation view to load
   */
  async function waitForConversationView() {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      const maxAttempts = 50;
      
      const check = () => {
        attempts++;
        // Look for conversation view indicators
        const conversationView = document.querySelector('div[data-message-id]') ||
                                  document.querySelector('div.adn') ||
                                  document.querySelector('div[role="list"] div[role="listitem"]');
        
        if (conversationView) {
          // Additional wait for content to fully render
          setTimeout(resolve, 500);
        } else if (attempts >= maxAttempts) {
          reject(new Error('Conversation view timeout'));
        } else {
          setTimeout(check, 100);
        }
      };
      
      check();
    });
  }

  /**
   * Wait for list view to reload
   */
  async function waitForListView() {
    return new Promise((resolve) => {
      let attempts = 0;
      const maxAttempts = 50;
      
      const check = () => {
        attempts++;
        const listView = document.querySelector('tr[role="row"] div[role="checkbox"]') ||
                         document.querySelector('div[role="checkbox"][aria-checked]');
        
        if (listView || attempts >= maxAttempts) {
          setTimeout(resolve, 300);
        } else {
          setTimeout(check, 100);
        }
      };
      
      check();
    });
  }

  /**
   * Navigate back to list view
   */
  async function navigateBack() {
    // Try multiple methods to go back
    
    // Method 1: Click the back button
    const backButton = document.querySelector('div[act="19"]') ||
                       document.querySelector('div[data-tooltip="Retour à la boîte de réception"]') ||
                       document.querySelector('div[data-tooltip="Back to Inbox"]') ||
                       document.querySelector('div[data-tooltip*="Retour"]') ||
                       document.querySelector('div[data-tooltip*="Back"]') ||
                       document.querySelector('.ak3 div[role="button"]');
    
    if (backButton) {
      backButton.click();
      return;
    }
    
    // Method 2: Use keyboard shortcut (u = back to list)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'u', bubbles: true }));
    
    // Method 3: History back as fallback
    await sleep(200);
    if (document.querySelector('div[data-message-id]')) {
      window.history.back();
    }
  }

  /**
   * Extract basic info from list row
   */
  function extractBasicInfoFromRow(row) {
    const info = {
      subject: '',
      date: '',
      participants: []
    };

    // Extract subject
    const subjectElement = row.querySelector('span[data-thread-id]') ||
                           row.querySelector('span.bog') ||
                           row.querySelector('span.bqe') ||
                           row.querySelector('td.xY span:not([email])');
    
    if (subjectElement) {
      info.subject = subjectElement.textContent?.trim() || 'Sans sujet';
    }

    // Extract date
    const dateElement = row.querySelector('td.xW span[title]') ||
                        row.querySelector('span.g3') ||
                        row.querySelector('td:last-child span');
    
    if (dateElement) {
      info.date = dateElement.getAttribute('title') || 
                  dateElement.textContent?.trim() || '';
    }

    return info;
  }

  /**
   * Extract full conversation data from the conversation view
   */
  async function extractFullConversation(basicInfo) {
    const conversation = {
      subject: basicInfo.subject || '',
      date: basicInfo.date || '',
      participants: [],
      messages: []
    };

    // Try to get subject from conversation view
    const subjectElement = document.querySelector('h2[data-thread-perm-id]') ||
                           document.querySelector('h2.hP') ||
                           document.querySelector('div.ha h2');
    
    if (subjectElement) {
      conversation.subject = subjectElement.textContent?.trim() || conversation.subject;
    }

    // Expand all collapsed messages first
    await expandAllMessages();

    // Find all message containers
    const messageContainers = document.querySelectorAll('div[data-message-id]') ||
                               document.querySelectorAll('div.adn.ads');

    if (messageContainers.length === 0) {
      // Try alternative selectors
      const altMessages = document.querySelectorAll('div[role="listitem"].kv');
      if (altMessages.length > 0) {
        for (const msgEl of altMessages) {
          const message = extractMessageFromElement(msgEl);
          if (message) {
            conversation.messages.push(message);
            addParticipant(conversation.participants, message.from);
          }
        }
      }
    } else {
      for (const msgEl of messageContainers) {
        const message = extractMessageFromElement(msgEl);
        if (message) {
          conversation.messages.push(message);
          addParticipant(conversation.participants, message.from);
        }
      }
    }

    return conversation;
  }

  /**
   * Add participant to list if not already present
   */
  function addParticipant(participants, person) {
    if (!person || !person.email) return;
    const exists = participants.some(p => p.email === person.email);
    if (!exists) {
      participants.push(person);
    }
  }

  /**
   * Expand all collapsed messages in a conversation
   */
  async function expandAllMessages() {
    // Click on collapsed message indicators
    const collapsedMessages = document.querySelectorAll('div.kQ, div.kv.gt, span.qu');
    
    for (const collapsed of collapsedMessages) {
      try {
        collapsed.click();
        await sleep(200);
      } catch (e) {
        // Ignore click errors
      }
    }
    
    // Also try expanding via the "show X more" type buttons
    const expandButtons = document.querySelectorAll('span.adx span, div.adx');
    for (const btn of expandButtons) {
      try {
        btn.click();
        await sleep(200);
      } catch (e) {
        // Ignore
      }
    }
    
    // Wait for expansion to complete
    await sleep(500);
  }

  /**
   * Extract message data from a message element
   */
  function extractMessageFromElement(msgEl) {
    const message = {
      from: { name: '', email: '' },
      to: [],
      cc: [],
      date: '',
      subject: '',
      body: ''
    };

    // Extract sender
    const senderElement = msgEl.querySelector('span[email]') ||
                          msgEl.querySelector('span.gD') ||
                          msgEl.querySelector('h3.iw span[email]');
    
    if (senderElement) {
      message.from.email = senderElement.getAttribute('email') || '';
      message.from.name = senderElement.getAttribute('name') || 
                          senderElement.textContent?.trim() || 
                          message.from.email;
    }

    // Extract recipients (To)
    const toContainer = msgEl.querySelector('span.g2') ||
                        msgEl.querySelector('div.ajy');
    if (toContainer) {
      const toEmails = toContainer.querySelectorAll('span[email]');
      toEmails.forEach(el => {
        message.to.push({
          email: el.getAttribute('email') || '',
          name: el.getAttribute('name') || el.textContent?.trim() || ''
        });
      });
    }

    // If no To found, try to find it in the header area
    if (message.to.length === 0) {
      const headerDetails = msgEl.querySelector('div.ajA') || 
                            msgEl.querySelector('table.cf');
      if (headerDetails) {
        const toSpans = headerDetails.querySelectorAll('span[email]');
        toSpans.forEach(el => {
          if (el !== senderElement) {
            message.to.push({
              email: el.getAttribute('email') || '',
              name: el.getAttribute('name') || el.textContent?.trim() || ''
            });
          }
        });
      }
    }

    // Extract date
    const dateElement = msgEl.querySelector('span.g3') ||
                        msgEl.querySelector('span[alt]') ||
                        msgEl.querySelector('td.gH span.gK');
    
    if (dateElement) {
      message.date = dateElement.getAttribute('title') || 
                     dateElement.getAttribute('alt') ||
                     dateElement.textContent?.trim() || '';
    }

    // Extract body - this is the most important part
    const bodyElement = msgEl.querySelector('div.a3s.aiL') ||
                        msgEl.querySelector('div.a3s') ||
                        msgEl.querySelector('div[data-message-id] div.ii.gt') ||
                        msgEl.querySelector('div.ii.gt div');
    
    if (bodyElement) {
      // Get text content, preserving some structure
      message.body = extractTextFromHtml(bodyElement);
    }

    // If body is still empty, try other selectors
    if (!message.body) {
      const altBody = msgEl.querySelector('div.adn.ads') ||
                      msgEl.querySelector('div[dir="ltr"]');
      if (altBody) {
        message.body = extractTextFromHtml(altBody);
      }
    }

    return message;
  }

  /**
   * Extract readable text from HTML element
   */
  function extractTextFromHtml(element) {
    if (!element) return '';
    
    // Clone the element to avoid modifying the original
    const clone = element.cloneNode(true);
    
    // Remove script and style elements
    clone.querySelectorAll('script, style, noscript').forEach(el => el.remove());
    
    // Remove Gmail's quoted text toggle buttons
    clone.querySelectorAll('div.gmail_quote_toggle, span.gmail_quote').forEach(el => el.remove());
    
    // Replace br and block elements with newlines
    clone.querySelectorAll('br').forEach(el => {
      el.replaceWith('\n');
    });
    
    clone.querySelectorAll('p, div, tr, li').forEach(el => {
      if (el.textContent?.trim()) {
        el.prepend(document.createTextNode('\n'));
      }
    });
    
    // Get text content
    let text = clone.textContent || clone.innerText || '';
    
    // Clean up the text
    text = text
      .replace(/\r\n/g, '\n')           // Normalize line endings
      .replace(/\n{3,}/g, '\n\n')       // Reduce multiple newlines
      .replace(/[ \t]+/g, ' ')          // Reduce multiple spaces
      .replace(/^\s+|\s+$/g, '')        // Trim
      .replace(/\n +/g, '\n')           // Remove leading spaces on lines
      .trim();
    
    return text;
  }

  /**
   * Format conversations for export
   */
  function formatExportContent(conversations) {
    const lines = [];
    const separator = '═'.repeat(80);
    const messageSeparator = '─'.repeat(60);
    const timestamp = new Date().toLocaleString('fr-FR');

    // Header
    lines.push(separator);
    lines.push('EXPORT GMAIL - CONVERSATIONS SÉLECTIONNÉES');
    lines.push(`Date d'export: ${timestamp}`);
    lines.push(`Nombre de conversations: ${conversations.length}`);
    lines.push(separator);
    lines.push('');

    // Each conversation
    conversations.forEach((conv, index) => {
      lines.push(`CONVERSATION ${index + 1}/${conversations.length}`);
      lines.push(separator);
      lines.push(`Sujet: ${conv.subject || 'Sans sujet'}`);
      lines.push(`Date: ${conv.date || 'Non spécifiée'}`);
      
      if (conv.participants.length > 0) {
        const participantList = conv.participants
          .map(p => p.email ? `${p.name} <${p.email}>` : p.name)
          .join(', ');
        lines.push(`Participants: ${participantList}`);
      }
      lines.push('');

      // Messages in conversation
      conv.messages.forEach((msg, msgIndex) => {
        if (msgIndex > 0) {
          lines.push('');
          lines.push(messageSeparator);
          lines.push('');
        }

        lines.push(`Message ${msgIndex + 1}:`);
        
        const fromStr = msg.from.email ? 
          `${msg.from.name} <${msg.from.email}>` : msg.from.name;
        lines.push(`De: ${fromStr}`);
        
        if (msg.to && msg.to.length > 0) {
          const toStr = msg.to
            .map(t => t.email ? `${t.name} <${t.email}>` : t.name)
            .join(', ');
          lines.push(`À: ${toStr}`);
        }
        
        if (msg.date) {
          lines.push(`Date: ${msg.date}`);
        }
        
        if (msg.subject) {
          lines.push(`Sujet: ${msg.subject}`);
        }
        
        lines.push('');
        lines.push('Contenu:');
        lines.push(msg.body || '[Aucun contenu]');
      });

      lines.push('');
      lines.push('');
    });

    // Footer
    lines.push(separator);
    lines.push('FIN DE L\'EXPORT');
    lines.push(separator);

    return lines.join('\n');
  }

  /**
   * Download the export as a text file
   */
  /**
   * Download the export as a text file
   * Uses multiple methods to ensure download works
   */
  function downloadExport(content) {
    const timestamp = new Date().toISOString()
      .replace(/[:.]/g, '-')
      .slice(0, 19);
    
    const filename = `${CONFIG.EXPORT_FILENAME_PREFIX}${timestamp}.txt`;
    
    try {
      // Method 1: Using Blob and createObjectURL (preferred)
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.cssText = 'position:fixed;left:-9999px;top:-9999px;';
      
      // Append to body, click, then clean up
      document.body.appendChild(link);
      
      // Use setTimeout to ensure the click happens after DOM update
      setTimeout(() => {
        link.click();
        
        // Clean up after a delay
        setTimeout(() => {
          if (link.parentNode) {
            document.body.removeChild(link);
          }
          URL.revokeObjectURL(url);
        }, 1000);
      }, 100);
      
      console.log(`[Gmail Exporter] Download initiated: ${filename}`);
      
    } catch (error) {
      console.error('[Gmail Exporter] Download method 1 failed:', error);
      
      // Method 2: Using data URI as fallback
      try {
        const dataUri = 'data:text/plain;charset=utf-8,' + encodeURIComponent(content);
        const link = document.createElement('a');
        link.href = dataUri;
        link.download = filename;
        link.click();
        console.log(`[Gmail Exporter] Download via data URI: ${filename}`);
      } catch (error2) {
        console.error('[Gmail Exporter] Download method 2 failed:', error2);
        
        // Method 3: Copy to clipboard as last resort
        try {
          navigator.clipboard.writeText(content).then(() => {
            showNotification('success', 'Export copié dans le presse-papiers (téléchargement bloqué)');
          });
        } catch (error3) {
          console.error('[Gmail Exporter] All download methods failed');
          showNotification('error', 'Impossible de télécharger. Vérifiez les permissions du navigateur.');
        }
      }
    }
  }

  /**
   * Show notification to user
   */
  function showNotification(type, message) {
    // Remove existing notification
    const existing = document.querySelector('.gmail-export-notification');
    if (existing) {
      existing.remove();
    }

    // SVG icons for notifications
    const successIcon = '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"></path></svg>';
    const errorIcon = '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path></svg>';

    const notification = document.createElement('div');
    notification.className = `gmail-export-notification ${type}`;
    notification.innerHTML = `
      <span class="notification-icon ${type}">${type === 'success' ? successIcon : errorIcon}</span>
      <span class="notification-message">${message}</span>
      <button class="notification-close" aria-label="Fermer">OK</button>
    `;

    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => notification.remove());

    document.body.appendChild(notification);

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.classList.add('fade-out');
        setTimeout(() => notification.remove(), 300);
      }
    }, 5000);
  }

  /**
   * Cleanup function
   */
  function cleanup() {
    if (state.observer) {
      state.observer.disconnect();
    }
    if (state.exportButton) {
      state.exportButton.remove();
    }
    clearTimeout(state.debounceTimer);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-initialize on navigation (Gmail is a SPA)
  let lastUrl = location.href;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      setTimeout(init, 500);
    }
  }).observe(document.body, { childList: true, subtree: true });

  // Cleanup on unload
  window.addEventListener('unload', cleanup);

})();
