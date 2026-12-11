import { useState, useEffect } from "react";
import QRCode from "qrcode";

const API = "http://localhost:3000";

function Home() {
  const [mealData, setMealData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");
  const [qr, setQr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [dark, setDark] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [mealResponse, profileResponse] = await Promise.all([
          fetch(`${API}/meal`, { credentials: "include" }),
          fetch(`${API}/profile`, { credentials: "include" }),
        ]);

        if (!mealResponse.ok || !profileResponse.ok) {
          throw new Error("Failed to load account data");
        }

        setMealData(await mealResponse.json());
        setProfile(await profileResponse.json());
      } catch (error) {
        setMessage(error.message);
      }
    }

    fetchData();

    const interval = setInterval(async () => {
      try {
        const response = await fetch(`${API}/meal`, {
          credentials: "include",
        });

        if (response.ok) setMealData(await response.json());
      } catch (error) {
        console.error(error);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  async function generateCoupon() {
    setLoading(true);
    setMessage("");
    setQr("");

    try {
      const response = await fetch(`${API}/generate`, {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();
      setMessage(data.message || "Request failed");

      if (!response.ok) return;

      if (data.couponToken) {
        setQr(await QRCode.toDataURL(data.couponToken));
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  const bg = dark ? "bg-[#191919]" : "bg-[#f5f5f4]";
  const surface = dark ? "bg-[#202020]" : "bg-white";
  const text = dark ? "text-[#eeeeee]" : "text-[#202020]";
  const muted = dark ? "text-[#888888]" : "text-[#888888]";
  const subtle = dark ? "bg-[#303030]" : "bg-[#f1f1ef]";
  const button = dark
    ? "bg-white text-black hover:bg-gray-200"
    : "bg-[#202020] text-white hover:bg-black";

  if (!mealData || !profile) {
    return (
      <div className={`min-h-screen ${bg} ${text} flex items-center justify-center text-sm`}>
        {message || "Loading..."}
      </div>
    );
  }

  const meal = mealData.currentMeal || mealData.nextMeal;

  return (
    <div className={`min-h-screen ${bg} ${text} transition-colors`}>

      {/* Header */}
      <header className={`h-20 ${surface} px-5 sm:px-10 flex items-center justify-between`}>

        <h1 className="font-bold text-lg tracking-tight">
          Token System.
        </h1>

        {/* Date and Time */}
        <div className="absolute left-1/2 -translate-x-1/2 text-center">
          <p className="text-sm font-semibold">
            {mealData.currentDate}
          </p>
          <p className={`text-xs ${muted} mt-1`}>
            {mealData.currentTime}
          </p>
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className={`flex items-center gap-2 sm:gap-3 ${subtle} rounded-lg px-3 py-2 text-sm`}
          >
            <div className="text-right hidden sm:block">
              <p className="font-medium">{profile.username}</p>
              <p className={`text-xs ${muted}`}>{profile.urn}</p>
            </div>
            <div className={`w-8 h-8 rounded-full ${dark ? "bg-[#444]" : "bg-[#dededb]"} flex items-center justify-center font-semibold`}>
              {profile.username?.charAt(0).toUpperCase()}
            </div>
          </button>

          {showProfile && (
            <div className={`absolute right-0 top-12 z-10 w-56 ${surface} rounded-lg p-4 shadow-lg`}>
              <p className="font-semibold text-sm">{profile.username}</p>
              <p className={`text-xs ${muted} mt-1`}>{profile.urn}</p>

              <div className={`h-px ${dark ? "bg-[#383838]" : "bg-[#eeeeee]"} my-3`} />

              <button
                onClick={() => setDark(!dark)}
                className={`w-full text-left text-sm py-2 ${muted}`}
              >
                {dark ? "Light mode" : "Dark mode"}
              </button>
            </div>
          )}
        </div>

      </header>

      {/* Main */}
      <main className="w-full px-5 sm:px-10 lg:px-16 py-10 sm:py-14">

        {/* Meal Information */}
        <div className={`${surface} rounded-lg p-6 sm:p-10`}>
          <p className={`text-sm ${muted}`}>
            {mealData.currentMeal ? "Current Meal" : "Next Meal"}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mt-3">

            <div>
              <h2 className="text-3xl sm:text-4xl font-semibold capitalize">
                {meal?.name || "No upcoming meals"}
              </h2>

              {meal && (
                <p className={`text-sm ${muted} mt-2`}>
                  {mealData.currentMeal
                    ? "Currently active"
                    : `Starts at ${meal.start}`}
                </p>
              )}
            </div>

            {mealData.currentMeal && (
              <button
                onClick={generateCoupon}
                disabled={loading}
                className={`${button} rounded-lg px-8 py-3 text-sm font-medium transition disabled:opacity-50`}
              >
                {loading ? "Generating..." : "Generate Coupon"}
              </button>
            )}

          </div>
        </div>

        {/* Response */}
        {message && (
          <div className={`${subtle} rounded-lg p-4 mt-5 text-sm`}>
            {message}
          </div>
        )}

        {/* QR Code */}
        {qr && (
          <div className={`${surface} rounded-lg mt-5 p-6 sm:p-10 flex flex-col items-center`}>
            <h3 className="font-semibold">Your Meal Coupon</h3>

            <div className="bg-white rounded-lg p-3 mt-5">
              <img
                src={qr}
                alt="Coupon QR Code"
                className="w-48 h-48 sm:w-56 sm:h-56"
              />
            </div>

            <p className={`text-xs ${muted} mt-4`}>
              Show this QR code at the counter.
            </p>
          </div>
        )}

      </main>
    </div>
  );
}

export default Home;