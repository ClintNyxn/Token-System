
function getMeal() {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  const currentDate = now.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });

  const meals = [
    { name: "breakfast", start: 480, end: 600 },
    { name: "lunch", start: 750, end: 930 },
    { name: "snacks", start: 1050, end: 1140 },
    { name: "dinner", start: 1200, end: 1290 },
  ];

  const currentMeal = meals.find( (meal) => currentTime >= meal.start && currentTime < meal.end) || null;
  const nextMeal = meals.find( (meal) => meal.start > currentTime) || meals[0]

  return { currentTime, currentDate, currentMeal, nextMeal };
}

module.exports = getMeal;