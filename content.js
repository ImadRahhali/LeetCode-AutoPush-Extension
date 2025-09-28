/////////////////// Folder Name State ////////////////////

let currentProblemFolder = null;

/////////////////// HELPERS ////////////////////

function getCodeFromEditor() {
  try {
    const editorDiv = document.querySelector(
      ".view-lines.monaco-mouse-cursor-text"
    );
    if (!editorDiv) return null;

    const lines = Array.from(editorDiv.querySelectorAll(".view-line")).map(
      (lineDiv) => lineDiv.innerText
    );

    return lines.join("\n");
  } catch (err) {
    console.error("Error getting code from editor:", err);
    return null;
  }
}

function getProblemFolder() {
  if (currentProblemFolder) return currentProblemFolder;

  try {
    const titleLink = document.querySelector(".text-title-large a");
    if (titleLink) {
      const text = titleLink.textContent.trim();
      const match = text.match(/^(\d+)\.\s+([\w\s-]+)/);
      if (match) {
        const number = match[1];
        const slug = match[2].toLowerCase().replace(/\s+/g, "-");
        currentProblemFolder = `${number}-${slug}`;
        return currentProblemFolder;
      }
    }

    const urlMatch = window.location.pathname.match(/\/problems\/([\w-]+)\//);
    if (urlMatch) {
      currentProblemFolder = urlMatch[1];
      return currentProblemFolder;
    }

    currentProblemFolder = `problem-${Date.now()}`;
    return currentProblemFolder;
  } catch {
    currentProblemFolder = `problem-${Date.now()}`;
    return currentProblemFolder;
  }
}

function getCurrentLanguage() {
  try {
    const langBtn = document.querySelector(
      '.flex.h-full.flex-nowrap.items-center button[aria-haspopup="dialog"]'
    );
    if (!langBtn) return "unknown";
    return langBtn.textContent.trim();
  } catch {
    return "unknown";
  }
}

function getFileExtension(language) {
  const map = {
    Python3: "py",
    JavaScript: "js",
    Java: "java",
    "C++": "cpp",
    C: "c",
    Go: "go",
    "C#": "cs",
  };
  return map[language] || "txt";
}

function getProblemDescription() {
  try {
    const container = document.querySelector(
      '[data-track-load="description_content"]'
    );
    if (!container) return "";
    return container.innerText.trim();
  } catch {
    return "";
  }
}

async function pushToGitHub(folder, filename, content, commitMsg, retries = 2) {
  const path = `${folder}/${filename}`;
  const apiUrl = `https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/contents/${path}`;

  try {
    let sha = null;
    const res = await fetch(apiUrl, {
      headers: { Authorization: `token ${GITHUB_TOKEN}` },
    });

    if (res.ok) {
      const data = await res.json();
      sha = data.sha;
      console.log(`File ${path} exists, will update it`);
    } else if (res.status !== 404) {
      console.error(
        `GitHub check file failed: ${res.status} ${res.statusText}`
      );
      if (retries > 0)
        return pushToGitHub(folder, filename, content, commitMsg, retries - 1);
      return;
    }

    const body = {
      message: commitMsg,
      content: btoa(unescape(encodeURIComponent(content))),
      sha: sha || undefined,
    };

    const pushRes = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        Authorization: `token ${GITHUB_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (pushRes.ok) console.log(`✅ Successfully pushed ${path}`);
    else {
      console.error(
        `❌ GitHub push failed: ${pushRes.status} ${pushRes.statusText}`
      );
      if (retries > 0)
        return pushToGitHub(folder, filename, content, commitMsg, retries - 1);
    }
  } catch (err) {
    console.error("GitHub push error:", err);
    if (retries > 0)
      return pushToGitHub(folder, filename, content, commitMsg, retries - 1);
  }
}

async function pushReadme(folder, problemName, content) {
  const path = `${folder}/README.md`;
  const apiUrl = `https://api.github.com/repos/${GITHUB_USERNAME}/${GITHUB_REPO}/contents/${path}`;
  try {
    const res = await fetch(apiUrl, {
      headers: { Authorization: `token ${GITHUB_TOKEN}` },
    });
    if (res.ok) {
      console.log("README already exists, skipping push");
      return;
    }
    await pushToGitHub(
      folder,
      "README.md",
      content,
      `Add ReadMe for ${problemName}`
    );
  } catch (err) {
    console.error("Failed to push README:", err);
  }
}

//////////////////// MAIN ////////////////////

function waitForSubmitButton(callback, interval = 500, timeout = 10000) {
  const start = Date.now();
  const timer = setInterval(() => {
    const btn = document.querySelector(
      '[data-e2e-locator="console-submit-button"]'
    );
    if (btn) {
      clearInterval(timer);
      console.log("Submit button found!");
      callback(btn);
    } else if (Date.now() - start > timeout) {
      clearInterval(timer);
      console.warn("Submit button not found after timeout");
    }
  }, interval);
}

waitForSubmitButton((submitButton) => {
  submitButton.addEventListener("click", () => {
    console.log("Submit clicked! Waiting for results...");

    const maxWait = 30000;
    const startTime = Date.now();

    const checkResult = setInterval(() => {
      const result = document.querySelector(
        '[data-e2e-locator="submission-result"]'
      );
      if (result && result.textContent.includes("Accepted")) {
        console.log("🎉 All test cases passed!");
        clearInterval(checkResult);

        const code = getCodeFromEditor();
        if (!code)
          return console.error("Failed to get code from Monaco editor");

        const folder = getProblemFolder();
        const language = getCurrentLanguage();
        const ext = getFileExtension(language);

        const slug = folder.split("-").slice(1).join("-");
        const filename = `${slug}.${ext}`;

        pushToGitHub(folder, filename, code, `Add ${filename} solution`);

        const description = getProblemDescription();
        if (description) pushReadme(folder, slug, description);
      }

      if (Date.now() - startTime > maxWait) {
        clearInterval(checkResult);
        console.warn("Timeout: Accepted result not detected");
      }
    }, 500);
  });
});
