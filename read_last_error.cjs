const fs = require('fs');
try {
    const report = JSON.parse(fs.readFileSync('lint_report_final.json', 'utf8'));
    report.forEach(f => {
        f.messages.forEach(m => {
            if (m.severity === 2) {
                console.log('FILE:', f.filePath);
                console.log('RULE:', m.ruleId);
                console.log('MSG:', m.message);
                console.log('LINE:', m.line);
            }
        });
    });
} catch (e) { console.error(e); }
