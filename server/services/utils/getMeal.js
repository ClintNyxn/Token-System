function getMeal() {
  const now = new Date();

  const currentTime = new Date( now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));

  // const minutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const minutes = 9 * 60 

  const currentDate = now.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", });

  function formatMealTime(minutes) {
    return new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60)
      .toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", });
  }

  const meals = [
    { name: "breakfast", start: 480, end: 600 },
    { name: "lunch", start: 750, end: 930 },
    { name: "snacks", start: 1050, end: 1140 },
    { name: "dinner", start: 1200, end: 1290 },
  ];

  const currentMeal =
    meals.find((meal) => minutes >= meal.start && minutes < meal.end) || null;

  const nextMeal = meals.find((meal) => meal.start > minutes) || null;

  return {
    currentTime: now.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    }),
    currentDate,
    currentMeal,
    nextMeal: nextMeal
      ? { name: nextMeal.name, start: formatMealTime(nextMeal.start) }
      : null,
  };
}

module.exports = getMeal;