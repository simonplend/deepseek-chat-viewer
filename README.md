# DeepSeek Chat Viewer

A web-based UI to browse, search, and analyze your exported DeepSeek chat history. This tool allows you to easily navigate through your `conversations.json` file with a clean, user-friendly interface inspired by the DeepSeek web app.

## Features

-   **Browse Conversations**: View a full list of your conversations, sorted by date.
-   **Grouped by Time**: Conversations are automatically grouped into categories like "Today," "Yesterday," and "Previous 7 Days" for easy navigation.
-   **Global Search**: Quickly find conversations by searching all titles.
-   **In-Conversation Search**: Search for specific text within a conversation, with all matches highlighted.
-   **Collapsible Reasoning**: The AI's reasoning (`THINK`) blocks are collapsed by default, keeping the main thread clean and readable.
-   **Copy Functionality**: Easily copy the content of a single message or the entire chat to your clipboard.
-   **Markdown Rendering**: Messages are rendered as Markdown, correctly formatting code blocks, lists, and other text styles.
-   **Secure & Private**: Your `conversations.json` file is never committed to the repository and is only used locally by your browser.

## Tech Stack

-   TypeScript
-   Vite
-   Vanilla Web Components

## Getting Started

### Prerequisites

-   Node.js and pnpm
-   Your `conversations.json` file exported from DeepSeek.

### Setup

1.  **Place Your Data**: Ensure your `conversations.json` file is located in the same parent directory as the `deepseek-chat-viewer` project folder. The file path should look something like this:
    ```
    parent-directory/
    ├── deepseek-chat-viewer/
    └── conversations.json
    ```

2.  **Install Dependencies**:
    ```bash
    pnpm install
    ```

3.  **Run the Development Server**:
    ```bash
    pnpm dev
    ```
    This command will first copy your `conversations.json` file into the `public` directory and then start the Vite development server. The application will be available at `http://localhost:5173`.

## How It Works

The application is a purely client-side tool. The `predev` script in `package.json` handles copying your `conversations.json` data into a location (`public/`) where it can be fetched by the browser. The data is never sent to a server, and the `.gitignore` file is configured to ensure your conversation history is never committed to the repository.
