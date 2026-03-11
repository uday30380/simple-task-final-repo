const fs = require('fs');
try {
    const content = fs.readFileSync('lint_report_final.json', 'utf8');
    const results = JSON.parse(content);
    let totalErrors = 0;

    results.forEach(f => {
        const errorMessages = f.messages.filter(m => m.severity === 2);
        if (errorMessages.length > 0) {
            console.log(`\nFile: ${f.filePath}`);
            errorMessages.forEach(m => {
                console.log(`  Line ${m.line}: ${m.message} (${m.ruleId})`);
                totalErrors++;
            });
        }
    });
    console.log(`\nTotal Errors: ${totalErrors}`);
} catch (e) {
    console.error(e);
}
