const puppeteer = require("puppeteer");
const fs = require("fs");

async function generateResumePDF(html) {
  const executablePath =
    process.env.CHROME_PATH ||
    "C:\\\\Program Files\\\\Google\\\\Chrome\\\\Application\\\\chrome.exe";

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox"],
    executablePath: fs.existsSync(executablePath) ? executablePath : undefined,
  });

  const page = await browser.newPage();

  await page.setContent(html, {
    waitUntil: "networkidle0",
  });

  const pdf = await page.pdf({
    format: "Letter",
    printBackground: true,
    margin: {
      top: "0.5in",
      bottom: "0.5in",
      left: "0.5in",
      right: "0.5in",
    },
  });

  await browser.close();

  return pdf;
}

module.exports = generateResumePDF;

if (require.main === module) {
  let input = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => (input += chunk));
  process.stdin.on("end", async () => {
    try {
      const pdf = await generateResumePDF(input);
      process.stdout.write(pdf);
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  });
}
