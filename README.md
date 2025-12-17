# Browser Cookie Catcher

This project demonstrates a proof-of-concept for a browser extension designed to capture various forms of client-side data, including HTTP cookies (even HttpOnly), LocalStorage, and SessionStorage. It comprises a Python server for receiving exfiltrated data and a Chrome extension that performs the data siphoning.

## Implementation Details

### `server.py`
This Python script acts as the "Echo Chamber" server. It listens for incoming HTTP GET and POST requests.
- **GET requests with `data` parameter**: Used for initial cookie exfiltration via `Image` beacons.
- **GET requests with `cookieData` parameter**: Used for XHR-based cookie exfiltration.
- **POST requests to `/xhr_log`**: Used for XHR-based cookie exfiltration (JSON or form-urlencoded).
- **POST requests to `/extension_log`**: Receives comprehensive cookie data, including HttpOnly cookies, from the browser extension's background script.
All captured data is logged to `captured_cookies.log`.

### `manifest.json`
This file defines the Chrome extension's manifest. Key configurations include:
- `manifest_version`: Set to 3 for modern Chrome extensions.
- `permissions`: Requests necessary permissions like `activeTab`, `scripting`, `cookies`, `webRequest`, and `tabs` to access browser data and inject scripts.
- `host_permissions`: Grants the extension access to `<all_urls>`, allowing it to run on any website.
- `background`: Specifies `background.js` as the service worker for background tasks.
- `content_scripts`: Injects `sipon_injector.js` into all web pages at `document_start` to ensure early execution.

### `sipon_injector.js`
This is the content script injected into every web page. It performs the following:
- **Cookie Exfiltration (via Image beacon)**: Attempts to send `document.cookie` (non-HttpOnly) to the server via an `Image` GET request.
- **Cookie Exfiltration (via XHR POST)**: Attempts to send `document.cookie` to the server via an `XMLHttpRequest` POST request.
- **LocalStorage and SessionStorage Exfiltration**: Captures and sends `localStorage` and `sessionStorage` data to the server via `Image` GET requests.
- **Communication with Background Script**: Sends a message to `background.js` to request all cookies, including HttpOnly ones.

### `background.js`
This is the extension's service worker, operating in the background with elevated privileges:
- **Listens for Messages**: Responds to messages from `sipon_injector.js` (e.g., `GET_ALL_COOKIES`).
- **HttpOnly Cookie Capture**: Uses `chrome.cookies.getAll` to retrieve all cookies, including HttpOnly and those from any domain.
- **Data Exfiltration**: Sends the comprehensive cookie data to the Python server's `/extension_log` endpoint via a POST request.

## How to Use

1.  **Start the Python Server**:
    Run `python server.py` in your terminal. This will start the server on `http://localhost:8080` (or the `PORT` specified in `server.py`).

2.  **Load the Chrome Extension**:
    *   Open Chrome and navigate to `chrome://extensions/`.
    *   Enable "Developer mode" using the toggle in the top right.
    *   Click "Load unpacked" and select the directory containing `manifest.json`, `sipon_injector.js`, and `background.js`.

3.  **Browse the Web**:
    As you navigate to different websites with the extension enabled, `sipon_injector.js` will attempt to exfiltrate available client-side data (cookies, local storage, session storage) and `background.js` will send all accessible cookies (including HttpOnly) to your Python server.

4.  **Monitor Captured Data**:
    The `server.py` script will print incoming data to its console and log all captured information to a file named `captured_cookies.log` in the same directory as `server.py`.

