
require('dotenv').config();
const { Octokit } = require('@octokit/rest');
const simpleGit = require('simple-git');
const fs = require('fs');
const path = require('path');

// Configuration for commit generation
const CONFIG = {
    minCommitsPerDay: parseInt(process.env.MIN_COMMITS_PER_DAY) || 0,
    maxCommitsPerDay: parseInt(process.env.MAX_COMMITS_PER_DAY) || 10,
    commitProbability: parseFloat(process.env.COMMIT_PROBABILITY) || 0.4,
    gitUserName: process.env.GIT_USER_NAME || 'GitHub Graph Builder',
    gitUserEmail: process.env.GIT_USER_EMAIL || 'noreply@example.com'
};

// Sample commit messages
const COMMIT_MESSAGES = [
    'Update documentation',
    'Fix bug in implementation',
    'Add new feature',
    'Refactor code structure',
    'Update dependencies',
    'Improve performance',
    'Add tests',
    'Fix typo',
    'Update README',
    'Code cleanup',
    'Add error handling',
    'Update configuration',
    'Optimize algorithm',
    'Add comments',
    'Remove unused code'
];

// Sample file content templates
const FILE_TEMPLATES = [
    `// Utility function
function formatDate(date) {
    return date.toISOString().split('T')[0];
}

module.exports = { formatDate };`,
    
    `// Configuration file
module.exports = {
    apiUrl: 'https://api.example.com',
    timeout: 5000,
    retries: 3
};`,
    
    `// Test file
const assert = require('assert');

describe('Utility functions', () => {
    it('should format date correctly', () => {
        const date = new Date('2023-01-01');
        // Test implementation
    });
});`,
    
    `# Project Documentation

## Overview
This is a sample project.

## Installation
\`\`\`bash
npm install
\`\`\`

## Usage
\`\`\`javascript
const utils = require('./utils');
\`\`\``,
    
    `{
    "name": "sample-project",
    "version": "1.0.0",
    "description": "Sample project",
    "main": "index.js",
    "scripts": {
        "test": "jest"
    }
}`
];

async function main() {
    let localRepoPath = '~/Test'; // Define outside try block for finally access

    try {
        // 1. Implement logic to read GitHub Personal Access Token (PAT) and repository name securely.
        const githubToken = process.env.GITHUB_TOKEN;
        if (!githubToken) {
            console.error('Error: GITHUB_TOKEN environment variable is not set.');
            console.error('Please set the GITHUB_TOKEN in your .env file or environment.');
            process.exit(1);
        }

        const [,, cliRepoName, cliStartDate, cliEndDate] = process.argv;
        const repoName = cliRepoName || process.env.REPO_NAME;
        const startDateStr = cliStartDate || process.env.START_DATE;
        const endDateStr = cliEndDate || process.env.END_DATE;

        if (!repoName || !startDateStr) {
            console.error('Error: Repository name or start date not specified.');
            console.error('Usage: node github_green_graph.js <repo-name> <YYYY-MM-DD> [YYYY-MM-DD]');
            console.error('Alternatively, set REPO_NAME and START_DATE in your .env file.');
            process.exit(1);
        }

        const startDate = new Date(startDateStr);
        if (isNaN(startDate.getTime())) {
            console.error('Error: Invalid start date format. Please use YYYY-MM-DD.');
            process.exit(1);
        }

        const endDate = endDateStr ? new Date(endDateStr) : new Date(); // Default to today if not provided
        if (isNaN(endDate.getTime())) {
            console.error('Error: Invalid end date format. Please use YYYY-MM-DD.');
            process.exit(1);
        }

        if (startDate > endDate) {
            console.error('Error: Start date cannot be after end date.');
            process.exit(1);
        }


        const octokit = new Octokit({
            auth: githubToken
        });

        console.log(`Attempting to create private repository: ${repoName}...`);
        try {
            await octokit.repos.createForAuthenticatedUser({
                name: repoName,
                private: true,
                auto_init: false, // We'll initialize it locally
                description: 'Repository for generating a green GitHub contribution graph.'
            });
            console.log(`Repository '${repoName}' created successfully.`);
        } catch (error) {
            if (error.status === 422) { // Repository already exists
                console.warn(`Repository '${repoName}' already exists. Skipping creation.`);
            } else {
                console.error(`Error creating repository '${repoName}':`, error.message);
                process.exit(1);
            }
        }
        
        const { data: { login } } = await octokit.users.getAuthenticated();
        const remoteRepoUrl = `https://${login}:${githubToken}@github.com/${login}/${repoName}.git`;
        localRepoPath = path.join(process.cwd(), `temp-${repoName}-${Date.now()}`); // Assign here

        console.log(`Cloning ${remoteRepoUrl} to ${localRepoPath}...`);
        
        await fs.promises.mkdir(localRepoPath, { recursive: true });
        const git = simpleGit(localRepoPath);
        await git.init();
        await git.addRemote('origin', remoteRepoUrl);

        // Create an initial empty commit if the repo is truly empty (no files at all)
        // This ensures there's a branch to push to.
        const initialFilePath = path.join(localRepoPath, 'initial.txt');
        await fs.promises.writeFile(initialFilePath, 'Initial commit to set up repository.');
        await git.add(initialFilePath);
        await git.commit('Initial commit', undefined, {
            '--date': new Date().toISOString() // Use current date for initial commit
        });
        await git.branch(['-M', 'main']);
        await git.push('origin', 'main'); // Push initial commit to main
        console.log('Initial commit pushed to establish main branch.');

        console.log(`Repository initialized and ready at ${localRepoPath}`);

        // Configure git user
        await git.addConfig('user.name', CONFIG.gitUserName);
        await git.addConfig('user.email', CONFIG.gitUserEmail);
        console.log(`Configured git user: ${CONFIG.gitUserName} <${CONFIG.gitUserEmail}>`);

        // 4. Implement a loop to generate random past dates and create commits with those dates.
        console.log(`Generating commits between ${startDate.toDateString()} and ${endDate.toDateString()}...`);
        const commitDates = [];
        let currentDate = new Date(startDate);
        currentDate.setHours(0, 0, 0, 0); // Normalize to start of day

        while (currentDate <= endDate) {
            if (Math.random() < CONFIG.commitProbability) {
                const numCommits = Math.floor(Math.random() * (CONFIG.maxCommitsPerDay - CONFIG.minCommitsPerDay + 1)) + CONFIG.minCommitsPerDay;
                
                for (let i = 0; i < numCommits; i++) {
                    const commitDate = new Date(currentDate);
                    // Add random hours/minutes to spread commits throughout the day
                    commitDate.setHours(Math.floor(Math.random() * 24));
                    commitDate.setMinutes(Math.floor(Math.random() * 60));
                    commitDate.setSeconds(Math.floor(Math.random() * 60));
                    commitDate.setMilliseconds(Math.floor(Math.random() * 1000));
                    commitDates.push(commitDate);
                }
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }

        commitDates.sort((a, b) => a.getTime() - b.getTime()); // Sort commits chronologically

        if (commitDates.length === 0) {
            console.warn('No commits generated based on the given probability and date range.');
            return;
        }

        console.log(`Creating ${commitDates.length} commits...`);
        for (let i = 0; i < commitDates.length; i++) {
            const commitDate = commitDates[i];
            const commitMessage = COMMIT_MESSAGES[Math.floor(Math.random() * COMMIT_MESSAGES.length)];
            const fileTemplate = FILE_TEMPLATES[Math.floor(Math.random() * FILE_TEMPLATES.length)];

            // Create/update a dummy file
            const fileName = `contribution-${i % 5}.txt`; // Use a few files to simulate changes
            const filePath = path.join(localRepoPath, fileName);
            const fileContent = `// Commit for ${commitDate.toISOString()}\n${fileTemplate}\n\n// Random data: ${Math.random()}`;

            await fs.promises.writeFile(filePath, fileContent);
            await git.add(filePath);

            await git.commit(commitMessage, undefined, {
                '--date': commitDate.toISOString()
            });
            process.stdout.write(`\r- Created commit ${i + 1}/${commitDates.length} on ${commitDate.toDateString()} `);
        }
        console.log('\nAll local commits created.');

        // 5. Push the local commits to the remote GitHub repository.
        console.log('Pushing all generated commits to remote...');
        await git.push('origin', 'main');
        console.log('All commits pushed successfully.');

    } catch (error) {
        console.error('An error occurred:', error.message);
        process.exit(1);
    } finally {
        // 6. Clean up: remove the temporary local repository directory.
        if (localRepoPath && fs.existsSync(localRepoPath)) {
            console.log(`Cleaning up temporary directory: ${localRepoPath}`);
            await fs.promises.rm(localRepoPath, { recursive: true, force: true });
            console.log('Temporary directory removed.');
        }
    }
}

main().catch(console.error);

