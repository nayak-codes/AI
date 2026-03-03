const express = require('express');
const { Ollama } = require('ollama');
const ROLES = require('../config/roles');

const router = express.Router();
const ollama = new Ollama({ host: process.env.OLLAMA_HOST || 'http://localhost:11434' });

const BASE_MODEL = process.env.MODEL || 'llama3.1:8b';

// Fine-tuned model names per role
const ROLE_MODELS = {
    study_tutor: 'rolexa-study-tutor',
    math_solver: 'rolexa-math-solver',
    science_expert: 'rolexa-science-expert',
    career_coach: 'rolexa-career-coach',
    health_advisor: 'rolexa-health-advisor',
    legal_guide: 'rolexa-legal-guide',
    exam_prep: 'rolexa-exam-prep',
};

// Cache which models are available (checked once on first request)
const modelCache = {};
async function getModel(roleId) {
    if (modelCache[roleId] !== undefined) return modelCache[roleId];
    const finetuned = ROLE_MODELS[roleId];
    try {
        await ollama.show({ model: finetuned });
        console.log(`[Model] Using fine-tuned: ${finetuned}`);
        modelCache[roleId] = finetuned;
    } catch {
        console.log(`[Model] Fine-tuned not found, using base: ${BASE_MODEL}`);
        modelCache[roleId] = BASE_MODEL;
    }
    return modelCache[roleId];
}

// POST /api/chat
router.post('/', async (req, res) => {
    const { roleId, messages = [], userMessage } = req.body;

    if (!roleId || !userMessage) {
        return res.status(400).json({ error: 'roleId and userMessage are required' });
    }

    const role = ROLES[roleId];
    if (!role) {
        return res.status(400).json({ error: `Unknown roleId: ${roleId}` });
    }

    const model = await getModel(roleId);
    console.log(`\n📨 [${role.title}] Model: ${model}`);
    console.log(`   User: ${userMessage.substring(0, 80)}`);

    // Set SSE headers for streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    try {
        // If using fine-tuned model, system prompt is baked in — don't duplicate it
        const isFinetuned = model !== BASE_MODEL;
        const ollamaMessages = [
            ...(!isFinetuned ? [{ role: 'system', content: role.systemPrompt }] : []),
            ...messages.map((m) => ({
                role: m.isAI ? 'assistant' : 'user',
                content: m.text,
            })),
            { role: 'user', content: userMessage },
        ];

        const stream = await ollama.chat({
            model,
            messages: ollamaMessages,
            stream: true,
            options: {
                temperature: 0.7,
                top_p: 0.9,
                num_predict: 1024,
            },
        });

        let fullResponse = '';
        for await (const chunk of stream) {
            const token = chunk.message?.content || '';
            if (token) {
                fullResponse += token;
                res.write(`data: ${JSON.stringify({ token })}\n\n`);
            }
        }

        res.write(`data: ${JSON.stringify({ done: true, fullResponse })}\n\n`);
        res.end();
        console.log(`✅ [${role.title}] ${fullResponse.length} chars`);

    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.cause?.code === 'ECONNREFUSED') {
            res.write(`data: ${JSON.stringify({ error: 'AI engine offline. Run: ollama serve' })}\n\n`);
        } else {
            res.write(`data: ${JSON.stringify({ error: 'AI response failed. Please try again.' })}\n\n`);
        }
        res.end();
    }
});

module.exports = router;
