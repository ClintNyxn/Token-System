import { createRoot } from "react-dom/client";
import App from "./app"

console.log("hello funny lookin' user.")

createRoot(document.querySelector("#root")).render(<App/>)