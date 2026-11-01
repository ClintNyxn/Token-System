import { createRoot } from "react-dom/client";

const Main = () => {
  function handle(e) {
    e.preventDefault();

    let id = e.target.elements.id.value;
    let name = e.target.elements.name.value;
    console.log(id, name);
  }

  return (
    <div>
      <form onSubmit={handle}>
        <input type="text" name="id" placeholder="URN Number" />
        <input type="text" name="name" placeholder="Name" />
        <button type="submit">Submit</button>
      </form>
    </div>
  );
};

createRoot(document.querySelector("#register")).render(<Main/>);
