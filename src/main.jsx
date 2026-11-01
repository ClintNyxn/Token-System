import { createRoot } from "react-dom/client";
import Profile from "./components/profile";
import Button from "./components/button";
import Calendar from "react-calendar";

function Main() {
  return (
    <div className="Screen">
      <div className="NavBar w-full h-15 flex justify-end">
        <Profile></Profile>
      </div>

      <main className="w-full h-80 flex justify-end items-end">
        <Calendar></Calendar>
        <div className="Button">
          <Button text={"Today's Menu"} className=""></Button>
        </div>
      </main>
    </div>
  );
}
createRoot(document.querySelector("#root")).render(<Main />);
