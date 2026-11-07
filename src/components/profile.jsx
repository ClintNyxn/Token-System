import React from "react";
import types from "./types";

function Profile({ back_name, back_link, name, urn }) {
  const auth = true;

  return (
    <div className={`w-full h-full rounded-md flex ${back_name ? "justify-between" : "justify-end"} items-center px-2`} >
      {back_name && (
        <a
          href={back_link || "https://localhost:3000"}
          className={`flex items-center gap-2 cursor-pointer ${types.button.active}`}
        >
          <i className="fa-solid fa-angle-left text-2xl"></i>
          <span>{back_name}</span>
        </a>
      )}

      {auth && (
        <div className="flex items-center gap-2">
          <div>
            <div className="StudentName text-xl">{name}</div>
            <div className="StudentId text-lg font-light">{urn}</div>
          </div>

          <i className="fa-solid fa-circle-user text-[3.5rem] m-2"></i>
        </div>
      )}
    </div>
  );
}

export default Profile;
