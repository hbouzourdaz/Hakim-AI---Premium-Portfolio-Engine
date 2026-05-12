const pdfParse = require("pdf-parse");
async function test() {
  const buffer = Buffer.from("%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n");
  try {
    const data = await pdfParse(buffer);
    console.log("load success", data.text);
  } catch (e) {
    console.log("load error:", e.message);
  }
}
test();
