import fs from 'fs';
try {
    const content = fs.readFileSync('lint_report_final.json', 'utf8');
    const results = JSON.parse(content);
    const errorFiles = results.filter(r => r.errorCount > 0);
    let output = 'Files with errors: ' + errorFiles.length + '\n';
    errorFiles.forEach(f => {
        output += `\nFile: ${f.filePath}\n`;
        f.messages.filter(m => m.severity === 2).forEach(m => {
            output += `  Line ${m.line}: ${m.message} (${m.ruleId})\n`;
        });
    });
    fs.writeFileSync('errors_clean.txt', output);
    console.log('Written to errors_clean.txt');
} catch (e) {
    console.error(e);
}
