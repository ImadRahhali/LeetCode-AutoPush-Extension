# LeetCode Auto-Push Chrome Extension

Automatically pushes your accepted LeetCode solutions to your GitHub repository.

---

## Features

- Detects when a solution is accepted on LeetCode
- Automatically pushes the code to a GitHub repo
- Organizes solutions in folders named like `123-problem-name`
- Supports multiple languages for the same problem
- Automatically creates a README.md with the problem description (only once per problem)

---

## Setup

### 1. Clone this repository

```bash
git clone <your-repo-url>
```

### 2. Add your GitHub credentials

Create a file named `config.js` in the root of the extension folder:

```js
// config.js
const GITHUB_TOKEN = "your_personal_access_token_here"; // with repo access.
const GITHUB_USERNAME = "your_github_username";
const GITHUB_REPO = "your_repo_name";
```

**Important:** Keep `config.js` private. Do not commit it to GitHub.

### 3. Load the extension in Chrome

1. Go to `chrome://extensions/`
2. Enable **Developer mode** (top-right corner)
3. Click **Load unpacked**
4. Select the folder containing `manifest.json`, `content.js`, and `config.js`

### 4. Use the extension

1. Open any LeetCode problem page
2. Solve and submit a solution
3. If accepted, your solution will automatically be pushed to your GitHub repository

---

## Supported Languages

- Python3 (`.py`)
- JavaScript (`.js`)
- Java (`.java`)
- C++ (`.cpp`)
- C (`.c`)
- Go (`.go`)
- C# (`.cs`)
- Any other language falls back to `.txt`

---

## Folder Structure

For each problem, a folder is created with the format:

```
<number>-<problem-slug>/
  solution.<ext>
  README.md  (problem description, only created the first time)
```

---

## Notes

- Only pushes accepted solutions
- README.md is created only the first time a problem is pushed
- Make sure your GitHub token has repo access
- If you change computers, just clone this repository and create your local `config.js` with your token

---

## Troubleshooting

- If the extension doesn't push solutions, check the console (F12) for errors
- Make sure your token is correct and has the right permissions
- Make sure you are on the problem page when submitting
