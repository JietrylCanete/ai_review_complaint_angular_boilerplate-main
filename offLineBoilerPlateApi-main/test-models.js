// test-models.js
require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

console.log('🔍 Testing Gemini API connection...');
console.log('GEMINI_KEY exists:', !!process.env.GEMINI_KEY);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY);

async function testModels() {
    // List of models to try (common ones)
    const modelsToTry = [
        'gemini-1.5-flash',
        'gemini-1.5-pro',
        'gemini-pro',
        'gemini-1.0-pro',
        'gemini-2.0-flash',
        'gemini-2.5-flash',
        'gemini-3-flash-preview'
    ];
    
    console.log('\n🔄 Testing different models...\n');
    
    for (const modelName of modelsToTry) {
        try {
            console.log(`📌 Testing model: ${modelName}`);
            
            const model = genAI.getGenerativeModel({ model: modelName });
            
            // Simple test prompt
            const result = await model.generateContent("Say 'Hello, I am working!' in one short sentence.");
            
            const response = result.response.text().trim();
            
            console.log(`✅ SUCCESS with ${modelName}`);
            console.log(`   Response: "${response}"\n`);
            
            // If this model works, we'll stop here
            console.log(`🎯 Recommended model: ${modelName}`);
            return modelName;
            
        } catch (err) {
            console.log(`❌ FAILED with ${modelName}`);
            console.log(`   Error: ${err.message}\n`);
        }
    }
    
    console.log('❌ No working models found!');
    return null;
}

// Run the test
testModels().then(workingModel => {
    if (workingModel) {
        console.log(`\n✅ Use this model in your code: "${workingModel}"`);
    } else {
        console.log('\n❌ Please check your GEMINI_KEY in .env file');
    }
});