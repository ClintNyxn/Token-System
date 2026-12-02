const data = require('./data/student.json')
const express = require("express");

const app = express()

app.get("/", (req, res) => {
    res.send("Helloooo!")
})

app.get("/signup", (req,res) => {
    res.send(data)
})

app.listen("3000", () => {
    console.log("server be running lads")
})
