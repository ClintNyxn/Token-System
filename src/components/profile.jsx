import React from "react";

function Profile({ ArrowItem }) {
  return (
    <div className="w-full h-full rounded-md flex justify-between items-center px-2">
      <div className="flex justify-center items-center">
        <div className="text-2xl"><i class="fa-solid fa-angle-left"></i> </div>
        <div> {ArrowItem ? 'meow' : null} </div>
      </div>

      <div className="flex justify-center items-center">

        <div>
          <div className="StudentName text-xl">Amay Sharma</div>
          <div className="StudentId text-lg font-light flex justify-start"> E25B070803 </div>
        </div>

        <div className="StudentPfp text-[3.5rem] m-2 ">
          {" "}
          <i class="fa-solid fa-circle-user"></i>{" "}
        </div>

      </div>
    </div>
  );
}

export default Profile;
