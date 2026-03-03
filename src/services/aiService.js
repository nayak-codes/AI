// Rolexa AI — Service layer
// Calls our self-hosted AI backend with streaming support

// PC's LAN IP — phone needs this to reach your backend over WiFi
// If this stops working, run `ipconfig` and update this IP
const BACKEND_URL = 'http://10.47.7.110:3000';

/**
 * Send a message and stream the response token by token.
 * @param {object} role
 * @param {Array} messages - previous messages
 * @param {string} userMessage
 * @param {function} onToken - called with each new token string as it arrives
 * @param {function} onDone - called when streaming is complete with full response
 * @param {function} onError - called if an error occurs
 */
export async function sendMessageStream(role, messages, userMessage, onToken, onDone, onError) {
    try {
        const response = await fetch(`${BACKEND_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ roleId: role.id, messages, userMessage }),
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || `Server error: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop(); // keep incomplete line in buffer

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.slice(6));
                        if (data.error) {
                            onError(new Error(data.error));
                            return;
                        }
                        if (data.token) {
                            onToken(data.token);
                        }
                        if (data.done) {
                            onDone(data.fullResponse);
                        }
                    } catch {
                        // skip malformed lines
                    }
                }
            }
        }
    } catch (error) {
        if (error.message.includes('Network request failed') || error.message.includes('Failed to fetch')) {
            onError(new Error('Cannot connect to AI server. Make sure the backend is running on port 3000.'));
        } else {
            onError(error);
        }
    }
}

/**
 * Check if the backend server is online
 */
export async function checkServerHealth() {
    try {
        const response = await fetch(`${BACKEND_URL}/health`, {
            signal: AbortSignal.timeout(3000),
        });
        return response.ok;
    } catch {
        return false;
    }
}
