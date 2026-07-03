require('dotenv').config();
const axios = require('axios');
const FormData = require('form-data');

// We bypass env.js to avoid the MongoDB crash and fetch the key directly
const apiKey = process.env.COGNEE_API_KEY ? process.env.COGNEE_API_KEY.trim() : null;

if (!apiKey) {
    console.error("❌ COGNEE_API_KEY is not set in your .env file!");
    process.exit(1);
}

const cogneeApi = axios.create({
    baseURL: 'https://tenant-cbad8f52-7b05-4e1e-952d-55f6f70e6825.aws.cognee.ai/api/v1',
    headers: {
        // 'Authorization': `Bearer ${apiKey}`,
        'X-Api-Key': apiKey, // Adding this just in case Cognee expects it here instead
        'Content-Type': 'application/json'
    }
});

async function runTest() {
    const testUserId = "test_user_123";
    const datasetName = `user_${testUserId}`;
    const form = new FormData();


    try {
        console.log("1️⃣ Adding memory to Cognee...");
        const textToRemember = "I have a dog named Buster. I love eating pepperoni pizza.";
        form.append('data', Buffer.from(textToRemember, 'utf-8'), {
            filename: 'memory.txt',
            contentType: 'text/plain'
        });
        form.append('datasetName', datasetName);

        await cogneeApi.post('/add', form, {
            headers: {
                ...form.getHeaders(),
                'X-Api-Key': apiKey
            }
        });
        console.log("✅ Text added successfully.");

        console.log("2️⃣ Cognifying the dataset (building the graph)...");
        // Waiting for background processing to finish (run_in_background: false)
        await cogneeApi.post('/cognify', {
            datasets: [datasetName],
            run_in_background: false
        });
        console.log("✅ Dataset Cognified.");

        console.log("3️⃣ Querying the memory...");
        const question = "What is my dog's name and what food do I like?";
        const response = await cogneeApi.post('/search', {
            query: question,
            datasets: [datasetName],
            search_type: "GRAPH_COMPLETION"
        });

        console.log("✅ Query Results:");
        console.log(JSON.stringify(response.data, null, 2));

    } catch (error) {
        console.error("❌ Test Failed!");
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Data:", JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }
    }
}

runTest();
