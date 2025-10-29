import { useEffect, useRef } from "react";
import Hls from "hls.js";

export default function VideoPlayer() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        const video = document.createElement("video");
        video.crossOrigin = "anonymous";
        video.muted = true;
        video.playsInline = true;
        video.loop = true;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        const hlsUrl = "http://localhost:5000/api/secure-hls/index.m3u8";
        let hls: Hls | null = null;

        if (Hls.isSupported()) {
            hls = new Hls({
                enableWorker: true,
                manifestLoadingMaxRetry: 1,
                fragLoadingMaxRetry: 1,
                levelLoadingMaxRetry: 1,
                xhrSetup: (xhr) => {
                    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
                },
            });

            hls.loadSource(hlsUrl);
            hls.attachMedia(video);

            hls.once(Hls.Events.MANIFEST_PARSED, () => {
                video.play().catch((e) => console.warn("Video play failed:", e));
            });
        }

        let frameId: number;

        const drawFrame = () => {
            if (!video.paused && !video.ended) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                frameId = requestAnimationFrame(drawFrame);
            }
        };

        video.addEventListener("play", drawFrame);
        video.addEventListener("ended", () => {
            video.currentTime = 0;
            video.play();
        });

        return () => {
            cancelAnimationFrame(frameId);
            video.pause();
            hls?.destroy();
        };
    }, []);

    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex-1 flex justify-center items-center bg-black rounded-lg overflow-hidden">
                <canvas
                    ref={canvasRef}
                    className="w-full h-full object-contain"
                />
            </div>
        </div>
    );
}
