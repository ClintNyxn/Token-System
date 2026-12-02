const data = require('./data/student.json')
const express = require("express");


const app = express()
app.use(express.json())

app.get("/", (req, res) => {
    res.send("Helloooo!")
})

app.get("/signup", (req,res) => {
    console.log(data.students)
    for(let i = 0; i < data.students.length; i++){
        console.log(data.students[i].urn)
    //     if(data.students[i].urn == (req.body.urn).trim().toLowerCase() && data.students[i].name == req.body.name.trim()){
    //         res.send("Signup successfull")
    //     }
    }
    res.send("Failed")

})

app.listen("3000", () => {
    console.log("server be running lads")
})
