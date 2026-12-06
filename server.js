const express = require("express");

const handleSignup = require("./services/signup");
const handleLogin = require("./services/login");
const authenticate = require("./middleware/authenticate");
const handleGenerate = require("./services/generate");
const handleVerifyQr = require("./services/verifyqr");
const cookieParser = require("cookie-parser");

const app = express();
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => { res.send("Welcome to Token System. login / signup"); });

app.post("/signup", handleSignup);
app.post("/login", handleLogin);


app.get("/generate", authenticate, handleGenerate);

app.post('/verify', handleVerifyQr)


app.listen("3000", () => { console.log("server be running lads"); });
