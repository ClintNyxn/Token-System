const express = require("express");

const handleSignup = require("./services/signup");
const handleLogin = require("./services/login");
const authenticate = require("./middleware/authenticate");
const handleHome = require("./services/home");
const handleGenerate = require("./services/generate");

const app = express();

app.use(express.json());

app.get("/", (req, res) => { res.send("Welcome to Token System. login / signup"); });

app.post("/signup", handleSignup);
app.post("/login", handleLogin);

app.use(authenticate);

app.get('/generate', handleGenerate)


app.listen("3000", () => { console.log("server be running lads"); });
