import { createRoot } from "react-dom/client";
import { FallingLeaves } from "falling-leaves/react";

import Profile from "./components/profile";
import types from "./components/types.js";

function Main() {
  return (
    <div className="Screen min-h-screen flex flex-col">
      <FallingLeaves />

      <div className="w-full flex justify-end">
        <Profile back_name={'Home'} back_link={'http://localhost:3000'} name={'amay sharma'} urn={1234} />
      </div>

      <main className="flex-1 w-full flex justify-end items-end">
        <button className={types.button.active}> <a href=""> Today's Menu </a> </button>
      </main>
    </div>
  );
}
createRoot(document.querySelector("#root")).render(<Main />);
