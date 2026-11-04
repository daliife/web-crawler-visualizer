import "./style.css"
import { articleHtml } from "./article/index"
import { startCrawler } from "./crawler/index"
import { initTheme, mountThemeToggle } from "./theme"

initTheme()
mountThemeToggle()

const app = document.querySelector("#app")
if (!app) throw new Error("Missing #app")

app.innerHTML = articleHtml()
startCrawler()
