const express = require("express");

const handleSignup = require('./services/signup')
const handleLogin = require('./services/login')


const app = express();

app.use(express.json());

app.get("/", (req, res) => { res.send("Token System"); });

app.post("/signup", handleSignup);

app.post("/login", handleLogin);


app.listen("3000", () => { console.log("server be running lads"); });
