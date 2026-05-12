const fs = require('fs');
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listModels() {
  const envFile = fs.readFileSync('.env.local', 'utf8');
  const apiKey = envFile.split('GEMINI_API_KEY=')[1].trim();
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    data.models.forEach(m => {
      console.log(`${m.name} - Methods: ${m.supportedGenerationMethods.join(', ')}`);
    });
  } catch(e) {
    console.error(e.message);
  }
}
listModels();
