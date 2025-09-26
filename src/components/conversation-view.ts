import type { Conversation, MappingItem, Fragment } from '../types';
import { marked } from 'marked';
import hljs from 'highlight.js';

marked.setOptions({
    highlight: function(code, lang) {
        const language = hljs.getLanguage(lang) ? lang : 'plaintext';
        return hljs.highlight(code, { language }).value;
    }
});

class ConversationView extends HTMLElement {
    private conversation: Conversation | null = null;
    private messageListElement: HTMLDivElement;
    private titleElement: HTMLHeadingElement;
    private searchElement: HTMLInputElement;
    private copyAllButton: HTMLButtonElement;

    constructor() {
        super();
        
        const header = document.createElement('div');
        header.className = 'conversation-header';

        this.titleElement = document.createElement('h2');
        
        this.copyAllButton = document.createElement('button');
        this.copyAllButton.textContent = 'Copy Chat';
        this.copyAllButton.className = 'copy-button';

        header.appendChild(this.titleElement);
        header.appendChild(this.copyAllButton);
        
        this.searchElement = document.createElement('input');
        this.searchElement.type = 'search';
        this.searchElement.placeholder = 'Search in this conversation...';

        this.messageListElement = document.createElement('div');
        this.messageListElement.id = "message-list";

        this.appendChild(header);
        this.appendChild(this.searchElement);
        this.appendChild(this.messageListElement);
    }

    connectedCallback() {
        this.searchElement.addEventListener('input', (e) => {
            const searchTerm = (e.target as HTMLInputElement).value.toLowerCase();
            this.filterMessages(searchTerm);
        });

        this.copyAllButton.addEventListener('click', () => this.copyFullChat());
    }

    private copyFullChat() {
        if (!this.conversation) return;

        const messages = this.getConversationMessages();
        let chatContent = '';
        messages.forEach(item => {
            if (item.message) {
                item.message.fragments.forEach(fragment => {
                    const prefix = fragment.type === 'REQUEST' ? 'User' : 'AI';
                    chatContent += `${prefix}:\n${fragment.content}\n\n`;
                });
            }
        });

        navigator.clipboard.writeText(chatContent.trim()).then(() => {
            const originalText = this.copyAllButton.textContent;
            this.copyAllButton.textContent = 'Copied!';
            setTimeout(() => { this.copyAllButton.textContent = originalText; }, 2000);
        });
    }

    setConversation(conversation: Conversation) {
        this.conversation = conversation;
        this.render();
    }

    filterMessages(searchTerm: string) {
        const term = searchTerm.trim();
        const messages = this.messageListElement.querySelectorAll('.message');
        const detailsElements = this.messageListElement.querySelectorAll('details');

        // First, clear all existing highlights
        const marks = this.messageListElement.querySelectorAll('mark');
        marks.forEach(mark => {
            const parent = mark.parentNode!;
            parent.replaceChild(document.createTextNode(mark.textContent!), mark);
            parent.normalize();
        });

        if (!term) {
            messages.forEach(m => (m as HTMLElement).style.display = 'flex');
            detailsElements.forEach(d => {
                d.style.display = 'block';
                d.open = false;
            });
            return;
        }
        
        const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escapedTerm, 'gi');

        messages.forEach(message => {
            const contentElement = message.querySelector('.content') as HTMLElement;
            const walker = document.createTreeWalker(contentElement, NodeFilter.SHOW_TEXT);
            const textNodes: Text[] = [];
            while(walker.nextNode()) textNodes.push(walker.currentNode as Text);

            let messageHasMatch = false;
            textNodes.forEach(node => {
                const nodeValue = node.nodeValue || '';
                const matches = [...nodeValue.matchAll(regex)];
                
                if (matches.length > 0) {
                    messageHasMatch = true;

                    const fragment = document.createDocumentFragment();
                    let lastIndex = 0;
                    matches.forEach(match => {
                        const index = match.index!;
                        const matchedText = match[0];

                        fragment.appendChild(document.createTextNode(nodeValue.substring(lastIndex, index)));
                        const mark = document.createElement('mark');
                        mark.textContent = matchedText;
                        fragment.appendChild(mark);
                        lastIndex = index + matchedText.length;
                    });
                    fragment.appendChild(document.createTextNode(nodeValue.substring(lastIndex)));
                    
                    node.parentNode!.replaceChild(fragment, node);
                }
            });

            if (messageHasMatch) {
                (message as HTMLElement).style.display = 'flex';
                const parentDetails = (message as HTMLElement).closest('details');
                if (parentDetails) {
                    parentDetails.open = true;
                }
            } else {
                (message as HTMLElement).style.display = 'none';
            }
        });

        detailsElements.forEach(details => {
            const hasVisibleMessages = details.querySelector('.message[style*="display: flex"]');
            details.style.display = hasVisibleMessages ? 'block' : 'none';
        });
    }

    private getConversationMessages(): MappingItem[] {
        if (!this.conversation) return [];
        
        const messages: MappingItem[] = [];
        let currentNodeId = this.conversation.mapping.root.children[0];
        
        while (currentNodeId) {
            const currentNode = this.conversation.mapping[currentNodeId];
            if (currentNode && currentNode.message) {
                messages.push(currentNode);
            }
            currentNodeId = currentNode?.children[0];
        }

        return messages;
    }
    
    private createMessageDiv(fragment: Fragment): HTMLDivElement {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', fragment.type);

        const avatar = document.createElement('div');
        avatar.classList.add('avatar');
        avatar.textContent = fragment.type === 'REQUEST' ? 'U' : 'A';
        
        const contentDiv = document.createElement('div');
        contentDiv.classList.add('content');
        const content = marked.parse(fragment.content) as string;
        contentDiv.innerHTML = content;

        const copyButton = document.createElement('button');
        copyButton.textContent = 'Copy';
        copyButton.classList.add('copy-button', 'copy-single-message');
        copyButton.addEventListener('click', () => {
            navigator.clipboard.writeText(fragment.content).then(() => {
                copyButton.textContent = 'Copied!';
                setTimeout(() => { copyButton.textContent = 'Copy'; }, 2000);
            });
        });
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(copyButton);

        return messageDiv;
    }

    render() {
        if (!this.conversation) {
            this.style.display = 'none';
            return;
        }

        this.style.display = 'flex';
        this.titleElement.textContent = this.conversation.title;
        this.messageListElement.innerHTML = '';

        const messages = this.getConversationMessages();

        messages.forEach(item => {
            if (item.message) {
                const fragments = item.message.fragments;
                const thinkFragment = fragments.find(f => f.type === 'THINK');
                const responseFragments = fragments.filter(f => f.type === 'RESPONSE');

                if (thinkFragment && responseFragments.length > 0) {
                    const messageDiv = document.createElement('div');
                    messageDiv.classList.add('message', 'RESPONSE');

                    const avatar = document.createElement('div');
                    avatar.classList.add('avatar');
                    avatar.textContent = 'A';
                    messageDiv.appendChild(avatar);

                    const contentContainer = document.createElement('div');
                    contentContainer.classList.add('content');

                    const details = document.createElement('details');
                    const summary = document.createElement('summary');
                    summary.textContent = 'Show reasoning';
                    details.appendChild(summary);

                    details.addEventListener('toggle', () => {
                        summary.textContent = details.open ? 'Hide reasoning' : 'Show reasoning';
                    });
                    
                    const reasoningContentDiv = document.createElement('div');
                    reasoningContentDiv.classList.add('reasoning');
                    reasoningContentDiv.innerHTML = marked.parse(thinkFragment.content) as string;
                    details.appendChild(reasoningContentDiv);
                    contentContainer.appendChild(details);

                    responseFragments.forEach(answerFragment => {
                        const answerContentDiv = document.createElement('div');
                        answerContentDiv.innerHTML = marked.parse(answerFragment.content) as string;
                        contentContainer.appendChild(answerContentDiv);
                    });
                    
                    messageDiv.appendChild(contentContainer);

                    const copyButton = document.createElement('button');
                    copyButton.textContent = 'Copy';
                    copyButton.classList.add('copy-button', 'copy-single-message');
                    copyButton.addEventListener('click', () => {
                        const fullContent = fragments.map(f => f.content).join('\n\n');
                        navigator.clipboard.writeText(fullContent).then(() => {
                            copyButton.textContent = 'Copied!';
                            setTimeout(() => { copyButton.textContent = 'Copy'; }, 2000);
                        });
                    });
                    messageDiv.appendChild(copyButton);
                    
                    this.messageListElement.appendChild(messageDiv);

                } else {
                    fragments.forEach(fragment => {
                        const messageDiv = this.createMessageDiv(fragment);
                        this.messageListElement.appendChild(messageDiv);
                    });
                }
            }
        });
    }
}

customElements.define('conversation-view', ConversationView);
