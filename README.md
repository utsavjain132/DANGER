# GitHub Graph Greener

## Overview

`github_green_graph.js` is a Node.js script designed to help users generate a more active-looking GitHub contribution graph. It automates the creation of a private GitHub repository and populates it with a realistic, probabilistic distribution of past-dated commits.

## Why Use This?

This script is ideal for personal experimentation or for showcasing consistent, albeit simulated, activity on your GitHub profile. It aims to generate contributions that appear more natural than a simple, daily commit streak.

## Features

*   **Realistic Commit Distribution:** Generates commits probabilistically across a specified date range, simulating varying daily activity patterns rather than a uniform "green wall."
*   **Varied Commit Content:** Uses a collection of sample commit messages and file content templates to make each commit unique and more authentic.
*   **Secure Authentication:** Utilizes a GitHub Personal Access Token (PAT) via environment variables for secure API interaction.
*   **Automated Repository Management:** Handles GitHub repository creation, local cloning, commit generation, and pushing to the remote repository.
*   **Automatic Cleanup:** Cleans up the temporary local repository after execution.

## Installation

To get started, ensure you have the necessary prerequisites and then install the project dependencies.

### Prerequisites

*   **Node.js**: Version 14 or higher.
*   **npm** (Node Package Manager): Typically bundled with Node.js.
*   **Git**: Version control system, installed and accessible in your PATH.

### Project Dependencies

1.  Navigate to the project directory in your terminal.
2.  Install the required Node.js packages:

    ```bash
    npm install
    ```

## Usage

### 1. Generate a GitHub Personal Access Token (PAT)

The script requires a GitHub Personal Access Token (PAT) with `repo` scope to authenticate with the GitHub API.

*   Go to your GitHub Settings -> Developer settings -> Personal access tokens -> Tokens (classic).
*   Click "Generate new token (classic)".
*   Give it a descriptive name (e.g., "green-graph-script").
*   Set an appropriate expiration date.
*   **Crucially, check the `repo` scope** (full control of private repositories).
*   Copy the generated token **immediately** as it won't be shown again. Treat this token like a password.

### 2. Set the `GITHUB_TOKEN` Environment Variable

For security, the script reads your PAT from an environment variable.

```bash
export GITHUB_TOKEN='YOUR_GENERATED_TOKEN'
```
*Replace `YOUR_GENERATED_TOKEN` with the actual token you copied.* This sets the variable for the current terminal session. For persistence, add it to your shell's configuration file (e.g., `.bashrc`, `.zshrc`).

### 3. Run the Script

Execute the script from your project directory:

```bash
node github_green_graph.js <repository_name> <start_date_yyyy-mm-dd> [end_date_yyyy-mm-dd]
```

*   `<repository_name>`: The desired name for the new private GitHub repository.
*   `<start_date_yyyy-mm-dd>`: The earliest date for commit generation (e.g., `2024-01-01`).
*   `[end_date_yyyy-mm-dd]` (optional): The latest date for commit generation. If omitted, it defaults to the current date.

**Examples:**

*   **Create `my-green-project` with commits from January 1, 2024, to today:**
    ```bash
    node github_green_graph.js my-green-project 2024-01-01
    ```
*   **Create `dev-history` with commits from March 1, 2023, to December 31, 2023:**
    ```bash
    node github_green_graph.js dev-history 2023-03-01 2023-12-31
    ```

## Important Warnings and Disclaimer

*   **Security Risk:** Your GitHub PAT grants significant access to your account. Handle it with extreme care. Never hardcode it. Revoke it when no longer needed.
*   **Ethical Use:** This script generates simulated activity. GitHub's terms of service may discourage artificial manipulation of contribution graphs. Use this tool responsibly and for personal experimentation only.
*   **API Rate Limits:** Excessive use may encounter GitHub API rate limits.
*   **Cleanup:** The script ensures that the temporary local Git repository created during its execution is automatically removed.

## License

This project is licensed under the ISC License.

## Author

Utsav Jain