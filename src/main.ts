import './style.css';
import 'highlight.js/styles/atom-one-dark.css';
import './components/conversation-list';
import './components/conversation-view';
import type { Conversation } from './types';

document.addEventListener('DOMContentLoaded', () => {
    const app = document.querySelector<HTMLDivElement>('#app')!;
    const conversationListComponent = document.querySelector('conversation-list')!;
    const conversationViewComponent = document.querySelector('conversation-view')!;
    const welcomeView = document.getElementById('welcome-view')!;

    app.addEventListener('conversation-selected', (event: Event) => {
        const customEvent = event as CustomEvent;
        const conversationId = customEvent.detail.conversationId;
        const conversation = (conversationListComponent as any).getConversationById(conversationId) as Conversation;
        
        if (conversation) {
            (conversationViewComponent as any).setConversation(conversation);
            welcomeView.style.display = 'none';
            conversationViewComponent.style.display = 'flex';
        }
    });
});
