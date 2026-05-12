const fs = require('fs');

async function testUpload() {
  try {
    const filePath = 'E:\\DESKTOP01\\HB\\HB_resume.pdf';
    console.log(`Reading file from ${filePath}...`);
    const fileBuffer = fs.readFileSync(filePath);
    
    // Create a Blob from the buffer
    const file = new File([fileBuffer], "HB_resume.pdf", { type: "application/pdf" });
    
    const formData = new FormData();
    formData.append("file", file);

    console.log("Sending POST request to http://localhost:3000/api/parse-cv...");
    const response = await fetch('http://localhost:3000/api/parse-cv', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();
    console.log("Status:", response.status);
    if (!response.ok) {
      console.log("Error response:", data);
    } else {
      console.log("Success! Parsed Data:", JSON.stringify(data.data, null, 2));
    }
  } catch (err) {
    console.error("Test failed:", err.message);
  }
}

testUpload();
