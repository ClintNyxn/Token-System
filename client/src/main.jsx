import { createRoot } from "react-dom/client";

function Main(){
    return(
        <div className="h-screen w-screen flex justify-center items-center">
            <span>Welcome to Token System, Never forget a coupon again</span>
        </div>
    )
}

createRoot(document.querySelector("#root")).render(<Main/>)