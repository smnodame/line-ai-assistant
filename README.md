# LINE AI Assistant

A simple AI-powered auto-responder for LINE web, running as a local server and a browser script.

## Prerequisites

- Node.js installed on your machine.
- Google Chrome browser.
- A LINE account.

## Setup

1.  Clone this repository or download the source code.
2.  Install the dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the root directory and add your OpenAI API key:
    ```
    OPENAI_API_KEY=your_openai_api_key_here
    PORT=3000
    ```

## Running the Server

Start the backend server which handles the AI processing:

```bash
node server.js
```
or 
```bash
npm start
```

The server will start on `http://localhost:3000` (or your configured PORT).

## Running the Client (Browser Script)

1.  Open **Google Chrome**.
2.  Go to [LINE for Web](https://chrome.google.com/webstore/detail/line/ophjlpahpchlmihnnnihgmmeilfjmjjc) or open the LINE Chrome extension.
3.  **Login** to your LINE account.
4.  **Open the specific chat** you want the bot to interact with.
5.  **Right-click** anywhere in the chat window and select **Inspect** to open the Developer Tools.
6.  Navigate to the **Console** tab in the Developer Tools.
7.  Copy the entire content of `script.js` from this project.
8.  Paste the code into the Console and press **Enter**.

## Usage

- The script will automatically monitor incoming messages in the open chat.
- When a new message arrives from the "other" person, it sends the conversation history to your local server.
- The server communicates with OpenAI to generate a helpful and polite response.
- The response is then automatically typed and sent in the chat.
- **To stop the bot**, simply refresh the LINE page in your browser.

## Customization

- You can modify the AI's personality in `services/ai.js` by changing the `SYSTEM_PROMPT`.
