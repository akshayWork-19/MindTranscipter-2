const FormData = require('form-data');
const axios = require('axios');
const config = require('../config/env');

// Base URL points to your tenant's API
const cogneeApi = axios.create({
    baseURL: 'https://tenant-cbad8f52-7b05-4e1e-952d-55f6f70e6825.aws.cognee.ai/api/v1',
    headers: {
        'X-Api-Key': config.COGNEE_API_KEY.trim(),
        'Content-Type': 'application/json'
    }
});

const addMemoryToCognee = async (userId, text) => {
    try {
        // We isolate data by user_id using the datasetName field
        const datasetName = `user_${userId.toString()}`;
        const form = new FormData();

        console.log(`Adding text to Cognee dataset: ${datasetName}...`);

        form.append('data', Buffer.from(text, 'utf-8'), {
            filename: 'memory.txt',
            contentType: 'text/plain'
        });
        form.append('datasetName', datasetName);

        await cogneeApi.post('/add', form, {
            headers: {
                ...form.getHeaders(),
                'X-Api-Key': config.COGNEE_API_KEY.trim()
            }
        });

        console.log(`Cognifying dataset: ${datasetName}...`);
        await cogneeApi.post('/cognify', {
            datasets: [datasetName],
            run_in_background: false // Wait for processing to finish
        });

        return { success: true };
    } catch (error) {
        console.error("Error adding to Cognee:", error.response?.data || error.message);
        throw error;
    }
};

const queryCogneeMemory = async (userId, question) => {
    try {
        const datasetName = `user_${userId.toString()}`;

        console.log(`Searching Cognee dataset: ${datasetName}...`);
        const response = await cogneeApi.post('/search', {
            query: question,
            datasets: [datasetName],
            search_type: "GRAPH_COMPLETION"
        });

        return response.data; // This returns the array of search results
    } catch (error) {
        console.error("Error querying Cognee:", error.response?.data || error.message);
        throw error;
    }
};

module.exports = { addMemoryToCognee, queryCogneeMemory };