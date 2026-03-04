/// <reference types="node" />
import { execSync } from 'child_process';

function findPostgresPorts() {
    try {
        const tasklist = execSync('tasklist /FI "IMAGENAME eq postgres.exe" /FO CSV /NH').toString();
        const pids = tasklist.split('\n')
            .map((line: string) => line.split(',')[1]?.replace(/"/g, ''))
            .filter((pid: any) => pid && !isNaN(parseInt(pid)));

        const uniquePids = [...new Set(pids)];
        console.log(`Found ${uniquePids.length} postgres.exe processes.`);

        const netstat = execSync('netstat -ano').toString();

        uniquePids.forEach((pid: any) => {
            const lines = netstat.split('\n').filter((line: string) => line.includes(pid) && line.includes('LISTENING'));
            if (lines.length > 0) {
                console.log(`PID ${pid} is listening on ports:`);
                lines.forEach((line: string) => {
                    const match = line.trim().split(/\s+/);
                    console.log(`  - ${match[1]}`);
                });
            }
        });
    } catch (err: any) {
        console.error('Error:', err.message);
    }
}

findPostgresPorts();
