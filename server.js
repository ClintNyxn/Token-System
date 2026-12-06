const express = require("express");

const handleSignup = require("./services/signup");
const handleLogin = require("./services/login");
const authenticate = require("./middleware/authenticate");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Token System");
});

app.post("/signup", handleSignup);
app.post("/login", handleLogin);

app.use(authenticate);

app.get("/home", (req, res) => {
  const now = new Date();
  const date = now.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })
  const currentTime = now.getHours() * 60 + now.getMinutes();

  const meals = [
    { name: "breakfast", start: 480, end: 600 },
    { name: "lunch", start: 750, end: 930 },
    { name: "snacks", start: 1050, end: 1140 },
    { name: "dinner", start: 1200, end: 1290 },
  ];

  const currentMeal = meals.find( (meal) => currentTime >= meal.start && currentTime < meal.end,);

  const nextMeal = meals.find((meal) => meal.start > currentTime) || meals[0]

  res.json({ date,currentTime, currentMeal, nextMeal});
});

app.listen("3000", () => {
  console.log("server be running lads");
});
