import { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";

function Verify() {
  const [cameraActive, setCameraActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const scannerRef = useRef(null);
  const processingRef = useRef(false);
  const lastScannedRef = useRef(null);

  async function startCamera() {
    setResult(null);
    lastScannedRef.current = null;

    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode("qr-reader");
      }

      await scannerRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1,
        },
        async (decodedText) => {
          if (processingRef.current || lastScannedRef.current === decodedText)
            return;

          processingRef.current = true;
          lastScannedRef.current = decodedText;
          setLoading(true);

          try {
            const response = await fetch("/verify", {
              method: "POST",
              credentials: "include",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                couponToken: decodedText,
              }),
            });

            const data = await response.json();

            setResult({
              success: response.ok,
              message: data.message || "Unknown response",
            });
          } catch (error) {
            console.error(error);

            setResult({
              success: false,
              message: "Could not connect to server",
            });

            lastScannedRef.current = null;
          } finally {
            processingRef.current = false;
            setLoading(false);
          }
        },
        () => {},
      );

      setCameraActive(true);
    } catch (error) {
      console.error("Camera error:", error);

      setResult({
        success: false,
        message: error.message || "Could not access camera",
      });
    }
  }

  async function stopCamera() {
    if (scannerRef.current?.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch (error) {
        console.error(error);
      }
    }

    setCameraActive(false);
    setLoading(false);
    processingRef.current = false;
  }

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner?.isScanning) {
        scanner.stop().catch(console.error);
      }
    };
  }, []);

  return (
    <div className="h-dvh w-full bg-[#191919] text-white flex flex-col overflow-hidden">
      {/* Header */}
      <header className="shrink-0 px-5 py-4 flex items-center justify-between">
        <h1 className="font-bold text-lg">Token System.</h1>

        <p className="text-xs text-gray-400">Coupon Verification</p>
      </header>

      {/* Camera */}
      <main className="flex-1 min-h-0 relative">
        <div
          id="qr-reader"
          className="absolute inset-0 w-full h-full overflow-hidden [&_video]:!w-full [&_video]:!h-full [&_video]:!object-cover [&_video]:!border-0 [&_video]:!transform-none"
        />

        {/* Camera Start Screen */}
        {!cameraActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#191919]">
            <button
              onClick={startCamera}
              className="bg-white text-black rounded-lg px-8 py-4 font-medium text-sm"
            >
              <i className="fa-solid fa-camera mr-2"></i>
              Start Camera
            </button>
          </div>
        )}

        {/* Bottom Controls */}
        {cameraActive && (
          <div className="absolute bottom-5 left-4 right-4 flex flex-col gap-3">
            {/* Verification Response */}
            {result && (
              <div
                className={`rounded-xl p-5 flex items-center gap-4 shadow-lg ${
                  result.success
                    ? "bg-green-600 text-white"
                    : "bg-red-600 text-white"
                }`}
              >
                <i
                  className={`fa-solid ${
                    result.success ? "fa-circle-check" : "fa-circle-xmark"
                  } text-3xl`}
                ></i>

                <p className="font-semibold text-lg sm:text-xl">
                  {result.message}
                </p>
              </div>
            )}
            {/* Loading */}
            {loading && (
              <div className="bg-white text-black rounded-lg p-3 text-center text-sm">
                <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                Verifying coupon...
              </div>
            )}

            {/* Stop Camera */}
            <button
              onClick={stopCamera}
              className="w-full bg-white text-black rounded-lg py-4 text-sm font-semibold"
            >
              <i className="fa-solid fa-video-slash mr-2"></i>
              Stop Camera
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default Verify;
