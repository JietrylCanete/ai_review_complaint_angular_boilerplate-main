const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize the Gemini API with your key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY);

// Use the working model - gemini-2.5-flash
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash"
});

async function generateResponse(message, category) {
    // Build prompt based on category
    let prompt = '';
    
    switch(category) {
        case 'Complaint':
            prompt = `
You are a professional, empathetic customer support representative.

A customer has submitted the following complaint:
"${message}"

Generate a professional, empathetic response that:
1. Acknowledges their concern and apologizes sincerely
2. Shows understanding of their specific frustration
3. Provides a solution or next steps to resolve the issue
4. Assures them that their feedback is valuable

Be specific to their complaint. Use a warm, professional tone.
Keep the response concise (3-5 sentences).

Format your response as plain text without any labels or prefixes.
            `;
            break;
            
        case 'Suggestion':
            prompt = `
You are an appreciative, enthusiastic customer support representative.

A customer has submitted the following suggestion:
"${message}"

Generate a positive, appreciative response that:
1. Thanks them sincerely for their specific suggestion
2. Acknowledges the value of their input
3. Shows enthusiasm about considering their idea
4. Encourages them to share more suggestions

Be specific to their suggestion. Use a warm, encouraging tone.
Keep the response concise (3-4 sentences).

Format your response as plain text without any labels or prefixes.
            `;
            break;
            
        case 'Feedback':
            prompt = `
You are a grateful, attentive customer support representative.

A customer has submitted the following feedback:
"${message}"

Generate a warm, appreciative response that:
1. Thanks them sincerely for their specific feedback
2. Acknowledges their comments
3. Shows how their feedback helps improve the service
4. Encourages them to continue sharing feedback

Be specific to their feedback. Use a grateful, warm tone.
Keep the response concise (3-4 sentences).

Format your response as plain text without any labels or prefixes.
            `;
            break;
            
        default:
            prompt = `
You are a friendly, helpful AI assistant.

A user has sent the following message:
"${message}"

Generate a helpful, friendly response that:
1. Acknowledges their message
2. Shows willingness to help
3. Asks clarifying questions if needed

Be specific to their message. Use a warm, approachable tone.
Keep the response concise (2-3 sentences).

Format your response as plain text without any labels or prefixes.
            `;
            break;
    }

    try {
        //console.log('🤖 Sending request to Gemini AI SDK...');
        
        const result = await model.generateContent(prompt);
        const response = result.response.text().trim();
        
        //console.log('✅ Successfully generated response (length:', response.length, 'chars)');
        
        return response;
    } catch (err) {
        console.error('❌ Gemini AI SDK Error:', err);
        throw new Error(`AI generation failed: ${err.message}`);
    }
}

module.exports = { generateResponse };