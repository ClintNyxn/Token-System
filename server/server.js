const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const handleSignup = require("./services/signup");
const handleLogin = require("./services/login");
const authenticate = require("./middleware/authenticate");
const authorize = require("./middleware/authorize");
const handleGenerate = require("./services/generate");
const handleVerify = require("./services/verify");
const getMeal = require("./services/utils/getMeal");
const handleProfile = require("./services/profile");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(express.static('client/dist'))
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.get("/", (req, res) => { res.send("Welcome to Token System. login / signup"); });

app.post("/signup", handleSignup);
app.post("/login", handleLogin);

app.post("/generate",authenticate, handleGenerate);
app.get('/meal', authenticate, (req,res)=>{ res.json(getMeal()) })
app.get("/profile", authenticate, handleProfile);

app.get('/verify', authenticate, authorize('admin'), handleVerify)


// app.listen(3000, '0.0.0.0',() => { console.log("server be running lads"); });
app.listen(3000,() => { console.log("server be running lads"); });
