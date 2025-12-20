const CashPulseAgent = require('../agent/agent');
const Alert = require('../models/Alert');

// Create agent instance
const agent = new CashPulseAgent();

const explainRisk = async (req, res) => {
    try {
        const result = await agent.run('Analyze business risks');
        res.json({
            explanation: result.response,
            steps: result.steps
        });
    } catch (error) {
        res.json({ explanation: 'Unable to analyze risks' });
    }
};

const handleGeneralQuery = async (req, res) => {
    try {
        const { query } = req.body;
        console.log('Agent Query:', query);

        const result = await agent.run(query || 'Give me an overview');

        console.log('✓ Agent completed in', result.duration);

        return res.json({
            response: result.response,
            steps: result.steps,
            toolsUsed: result.toolsUsed,
            duration: result.duration
        });

    } catch (error) {
        console.error('Agent Error:', error.message);
        return res.json({
            response: '## Error\n\nSorry, I encountered an issue. Please try again.',
            steps: [{ step: 'Error', status: 'failed', detail: error.message }]
        });
    }
};

// Get alerts for user
const getAlerts = async (req, res) => {
    try {
        const alerts = await Alert.find({ read: false })
            .sort({ createdAt: -1 })
            .limit(10);
        res.json(alerts);
    } catch (error) {
        res.json([]);
    }
};

// Mark alert as read
const markAlertRead = async (req, res) => {
    try {
        await Alert.findByIdAndUpdate(req.params.id, { read: true });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { explainRisk, handleGeneralQuery, getAlerts, markAlertRead };
