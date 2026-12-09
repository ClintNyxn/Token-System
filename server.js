const express = require("express");
const cors = require("cors");


const handleSignup = require("./services/signup");
const handleLogin = require("./services/login");
const authenticate = require("./middleware/authenticate");
const handleGenerate = require("./services/generate");
const handleVerify = require("./services/verify");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(express.static('client/dist'))
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.get("/", (req, res) => { res.send("Welcome to Token System. login / signup"); });

app.post("/signup", handleSignup);
app.post("/login", handleLogin);


app.get("/generate",authenticate, handleGenerate);

app.post('/verify', handleVerify)


app.listen("3000", () => { console.log("server be running lads"); });
