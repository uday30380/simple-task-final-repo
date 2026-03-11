const fs = require('fs');

try {
    const data = fs.readFileSync('lint_report_final.json', 'utf8');
    const report = JSON.parse(data);

    let totalErrors = 0;
    let totalWarnings = 0;
    const ruleCounts = {};
    const fileCounts = {};

    report.forEach(file => {
        if (file.messages.length > 0) {
            let fileErrorCount = 0;
            let fileWarningCount = 0;

            file.messages.forEach(msg => {
                if (msg.severity === 2) {
                    totalErrors++;
                    fileErrorCount++;
                } else {
                    totalWarnings++;
                    fileWarningCount++;
                }

                if (!ruleCounts[msg.ruleId]) {
                    ruleCounts[msg.ruleId] = { errors: 0, warnings: 0 };
                }
                if (msg.severity === 2) {
                    ruleCounts[msg.ruleId].errors++;
                } else {
                    ruleCounts[msg.ruleId].warnings++;
                }
            });

            if (fileErrorCount > 0 || fileWarningCount > 0) {
                fileCounts[file.filePath] = { errors: fileErrorCount, warnings: fileWarningCount };
            }
        }
    });

    console.log(`Total Errors: ${totalErrors}`);
    console.log(`Total Warnings: ${totalWarnings}`);

    console.log('\\n--- Files with ERRORS ---');
    report.forEach(file => {
        const errors = file.messages.filter(msg => msg.severity === 2);
        if (errors.length > 0) {
            console.log(`ERROR_FILE: ${file.filePath}`);
            errors.forEach(err => {
                console.log(`  [${err.ruleId}] Line ${err.line}: ${err.message}`);
            });
        }
    });

} catch (err) {
    console.error('Error parsing lint report:', err);
}
