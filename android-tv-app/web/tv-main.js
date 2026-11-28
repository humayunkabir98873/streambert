// Android TV entry: TV-only pieces first, then the unmodified desktop app.
// html.tv scopes the TV styles in tv.css.
document.documentElement.classList.add("tv");
import "./tv.css";
import "./webview-element.js";
import "./tv-nav.js";
import "../../src/main.jsx";
