const express = require("express");

const handleSignup = require('./services/signup')
const handleLogin = require('./services/login')
const authenticate = require('./middleware/authenticate')


const app = express();

app.use(express.json());

app.get("/", (req, res) => { res.send("Token System"); });

app.post("/signup", handleSignup);
app.post("/login", handleLogin);

app.use(authenticate)

app.get('/protected', (req,res)=>{
    console.log(req)
    res.send("secret hehe")
})



app.listen("3000", () => { console.log("server be running lads"); });
