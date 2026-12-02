const data = require('./data/student.json')
const express = require("express");

const fs = require("fs")
const path = require('path')
const userFilePath = path.join(__dirname, 'data', 'users.json')
let userData = JSON.parse(fs.readFileSync(userFilePath, 'utf-8' ))

const app = express()
app.use(express.json())

app.get("/", (req, res) => {
    res.send("Helloooo!")
})

function addUser(x, y, z){
    for(let i = 0; i < userData.registered.length; i++){
        if(userData.registered[i].urn == x && userData.registered[i].name == y){
            return false
        }
    }
    userData.registered.push({urn: x, name: y, password: z})
    fs.writeFileSync(userFilePath, JSON.stringify(userData, null, 2))
}

app.post("/signup", (req,res) => {
    for(let i = 0; i < data.students.length; i++){
        if(data.students[i].urn == (req.body.urn).trim().toLowerCase() && data.students[i].name == req.body.name.trim()){
            addUser(req.body.urn, req.body.name, req.body.password)
            return res.send("Signup successfull")
        }
    }
    res.send("Failed")
})

app.post('/login', (req, res) => {
    for(let i = 0; i < userData.registered.length; i++){
        if(userData.registered[i].urn == req.body.urn && userData.registered[i].password == req.body.password){
            return res.send('Logged in')
        }
    }
    res.send("Invalid Credentials")
})

app.listen("3000", () => {
    console.log("server be running lads")
})
