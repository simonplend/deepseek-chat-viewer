import type { Conversation } from '../types';

class ConversationList extends HTMLElement {
    private conversations: Conversation[] = [];
    private filteredConversations: Conversation[] = [];
    private listElement: HTMLUListElement;

    constructor() {
        super();
        this.listElement = document.createElement('ul');
        this.listElement.id = 'conversation-list-component';
    }

    async connectedCallback() {
        this.appendChild(this.listElement);
        await this.fetchConversations();
        this.render();

        const globalSearch = document.getElementById('global-search') as HTMLInputElement;
        globalSearch.addEventListener('input', (e) => {
            const searchTerm = (e.target as HTMLInputElement).value.toLowerCase();
            this.filterConversations(searchTerm);
            this.render();
        });

        this.listElement.addEventListener('click', (e) => {
            if (e.target && (e.target as HTMLElement).tagName === 'LI') {
                const conversationId = (e.target as HTMLElement).dataset.id;
                if (conversationId) {
                    this.dispatchEvent(new CustomEvent('conversation-selected', {
                        detail: { conversationId },
                        bubbles: true,
                    }));

                    // highlight selected item
                    this.querySelectorAll('li').forEach(li => li.classList.remove('selected'));
                    (e.target as HTMLElement).classList.add('selected');
                }
            }
        });
    }

    async fetchConversations() {
        try {
            const response = await fetch('/conversations.json');
            this.conversations = await response.json();
            this.conversations.sort((a, b) => new Date(b.inserted_at).getTime() - new Date(a.inserted_at).getTime());
            this.filteredConversations = this.conversations;
        } catch (error) {
            console.error('Error fetching conversations:', error);
        }
    }

    filterConversations(searchTerm: string) {
        this.filteredConversations = this.conversations.filter(convo =>
            convo.title.toLowerCase().includes(searchTerm)
        );
    }

    render() {
        this.listElement.innerHTML = '';
        this.filteredConversations.forEach(convo => {
            const li = document.createElement('li');
            li.textContent = convo.title;
            li.dataset.id = convo.id;
            this.listElement.appendChild(li);
        });
    }

    getConversationById(id: string): Conversation | undefined {
        return this.conversations.find(c => c.id === id);
    }
}

customElements.define('conversation-list', ConversationList);
