import fs from 'fs';
import path from 'path';

const filePath = path.resolve('./routes/summarizeRoute.js');
const contents = fs.readFileSync(filePath, 'utf8');
console.log('file contents:\n', contents);


console.log('routes dir listing:', fs.readdirSync('./routes'));
console.log('file stat:', fs.statSync(filePath));

const groqPath = path.resolve('./services/groqService.js');
console.log('\nservices dir listing:', fs.readdirSync('./services'));
console.log('groq file stat:', fs.statSync(groqPath));
console.log('groq contents:\n', fs.readFileSync(groqPath, 'utf8'));

// now attempt dynamic import
try {
	const mod = await import('./routes/summarizeRoute.js');
	console.log('module keys:', Object.keys(mod));
	console.log('module object:', mod);
} catch (err) {
	console.error('dynamic import error:', err);
}
