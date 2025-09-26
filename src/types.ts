export interface Conversation {
    id: string;
    title: string;
    inserted_at: string;
    updated_at: string;
    mapping: Record<string, MappingItem>;
}

export interface MappingItem {
    id: string;
    parent: string | null;
    children: string[];
    message: Message | null;
}

export interface Message {
    files: any[]; // You might want to define a proper type for files
    model: string;
    inserted_at: string;
    fragments: Fragment[];
}

export interface Fragment {
    type: 'REQUEST' | 'RESPONSE';
    content: string;
}
