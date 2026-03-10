const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

const mockQuestions = [
    { id: 1, question: "What is the brain of the computer?", options: ["Hard Drive", "Monitor", "CPU", "RAM"], answer: 2 },
    { id: 2, question: "Which of the following is an operating system?", options: ["Google Chrome", "Windows 10", "Microsoft Word", "Adobe Photoshop"], answer: 1 },
    { id: 3, question: "What does RAM stand for?", options: ["Read Access Memory", "Random Access Memory", "Rapid Action Memory", "Real Application Memory"], answer: 1 },
    { id: 4, question: "Which unit is used to measure computer speed?", options: ["Kilograms", "Litres", "Hertz", "Metres"], answer: 2 },
    { id: 5, question: "What is the smallest unit of data in a computer?", options: ["Bit", "Byte", "Kilobyte", "Megabyte"], answer: 0 },
    { id: 6, question: "Which device is used for input?", options: ["Printer", "Speaker", "Monitor", "Keyboard"], answer: 3 },
    { id: 7, question: "What does HTTP stand for?", options: ["HyperText Transfer Protocol", "High Transfer Text Protocol", "Hyperlink Text Tool", "HyperTech Text Process"], answer: 0 },
    { id: 8, question: "Which of these is a programming language?", options: ["HTML", "CSS", "Python", "TCP/IP"], answer: 2 },
    { id: 9, question: "What is the main function of an antivirus?", options: ["To speed up the PC", "To protect against malware", "To browse the web", "To play games"], answer: 1 },
    { id: 10, question: "What is a firewall used for?", options: ["Cooling the computer", "Security in a network", "Writing code", "Printing documents"], answer: 1 },
    { id: 11, question: "Which one is a storage device?", options: ["SSD", "CPU", "Keyboard", "Webcam"], answer: 0 },
    { id: 12, question: "What does GUI stand for?", options: ["General User Interface", "Graphical User Interface", "Global Utility Index", "Grand Unit Integration"], answer: 1 },
    { id: 13, question: "Which of the following is a cloud storage service?", options: ["Google Drive", "NotePad", "Calculator", "VLC Player"], answer: 0 },
    { id: 14, question: "What is the binary representation of decimal 2?", options: ["01", "10", "11", "100"], answer: 1 },
    { id: 15, question: "What is the purpose of an IP address?", options: ["To identify a device on a network", "To name a file", "To measure screen resolution", "To charge the battery"], answer: 0 },
    { id: 16, question: "Which protocol is used for sending emails?", options: ["SMTP", "FTP", "HTTP", "HTTPS"], answer: 0 },
    { id: 17, question: "What is the shortcut for 'Copy' in Windows?", options: ["Ctrl + V", "Ctrl + X", "Ctrl + C", "Ctrl + Z"], answer: 2 },
    { id: 18, question: "What is the shortcut for 'Paste' in Windows?", options: ["Ctrl + V", "Ctrl + X", "Ctrl + C", "Ctrl + Z"], answer: 0 },
    { id: 19, question: "What does URL stand for?", options: ["Universal Resource Locator", "Uniform Resource Locator", "Unit Resource Link", "User Register List"], answer: 1 },
    { id: 20, question: "Which extension is used for Excel files?", options: [".docx", ".xlsx", ".pptx", ".txt"], answer: 1 },
    { id: 21, question: "What is the function of a router?", options: ["To display images", "To connect networks", "To type text", "To play music"], answer: 1 },
    { id: 22, question: "What is 'Open Source' software?", options: ["Software with free source code", "Software you must buy", "Software with no code", "Software only for Mac"], answer: 0 },
    { id: 23, question: "Which language is used for web styling?", options: ["SQL", "Python", "CSS", "C++"], answer: 2 },
    { id: 24, question: "What does SQL stand for?", options: ["Simple Query Logic", "Structured Query Language", "Standard Question List", "System Quick Link"], answer: 1 },
    { id: 25, question: "What is a 'Bug' in programming?", options: ["An insect", "An error in code", "A hardware part", "A type of computer"], answer: 1 },
    { id: 26, question: "Which one is not a social network?", options: ["Facebook", "LinkedIn", "Instagram", "Wikipedia"], answer: 3 },
    { id: 27, question: "What does BIOS stand for?", options: ["Basic Input Output System", "Binary Input Output System", "Basic Internal Operating System", "Beyond Internal Output Standard"], answer: 0 },
    { id: 28, question: "What is the main function of RAM?", options: ["Permanent storage", "Temporary data storage", "Displaying graphics", "Cooling"], answer: 1 },
    { id: 29, question: "What is phishing?", options: ["A type of fishing", "A fraudulent attempt to obtain sensitive info", "A programming tool", "A network speed"], answer: 1 },
    { id: 30, question: "What does PDF stand for?", options: ["Private Document Format", "Portable Document Format", "Printable Data File", "Personal Digital Folder"], answer: 1 }
];

router.get('/questions', auth, (req, res) => {
    res.json(mockQuestions.map(q => ({ ...q, answer: undefined }))); // Hide answers
});

const fs = require('fs');
const path = require('path');

const RESULTS_FILE = path.join(__dirname, '..', 'data', 'results.json');

function ensureDB() {
    const dir = path.dirname(RESULTS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(RESULTS_FILE)) fs.writeFileSync(RESULTS_FILE, JSON.stringify([]));
}

function readResults() {
    ensureDB();
    try { return JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf-8')); }
    catch { return []; }
}

function writeResults(results) {
    ensureDB();
    fs.writeFileSync(RESULTS_FILE, JSON.stringify(results, null, 2));
}

router.post('/submit', auth, (req, res) => {
    const { score, total, violations, status, variantLabel } = req.body;
    const authHeader = req.headers.authorization;
    const token = authHeader.split(' ')[1];
    const jwt = require('jsonwebtoken');

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'proctorAI_secret_2026');
        const results = readResults();
        
        const newResult = {
            id: Date.now().toString(),
            userId: decoded.id,
            email: decoded.email,
            score,
            total,
            violations,
            status,
            variantLabel,
            createdAt: new Date().toISOString()
        };

        results.push(newResult);
        writeResults(results);

        res.json({ message: 'Exam submitted', ...newResult });
    } catch (error) {
        console.error("Submit error", error);
        res.status(500).json({ message: 'Error saving result' });
    }
});

module.exports = router;
