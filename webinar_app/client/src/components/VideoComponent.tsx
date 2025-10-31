import { useEffect, useRef } from "react";
import Hls from "hls.js";
import { socket } from "../socket";

type Props = {
    isAdmin?: boolean;
    boid_soid?: string | null;
};

export default function VideoPlayer({ isAdmin = false, boid_soid }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);

    useEffect(() => {
        const token = localStorage.getItem("user_token") || localStorage.getItem("admin_token");
        if (!token || !boid_soid) return;

        socket.emit("joinVideoRoom", boid_soid);
        console.log("Joined room:", boid_soid);

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        const video = document.createElement("video");
        videoRef.current = video;

        video.crossOrigin = "anonymous";
        video.muted = !isAdmin;
        video.playsInline = true;
        video.controls = isAdmin;
        video.width = canvas.width;
        video.height = canvas.height;

        const hlsUrl = "http://localhost:5000/api/secure-hls/index.m3u8";
        let hls: Hls | null = null;

        if (Hls.isSupported()) {
            hls = new Hls({
                enableWorker: true,
                xhrSetup: (xhr) => xhr.setRequestHeader("Authorization", `Bearer ${token}`),
            });

            hls.loadSource(hlsUrl);
            hls.attachMedia(video);

            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                console.log("HLS manifest parsed");
            });

            hls.on(Hls.Events.ERROR, (event, data) => {
                console.error("HLS error:", event, data);
            });
        }

        let frameId: number;
        const drawFrame = () => {
            if (video.readyState >= 2 && !video.paused && !video.ended) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            }
            frameId = requestAnimationFrame(drawFrame);
        };
        drawFrame();

        if (isAdmin) {
            video.addEventListener("play", () => {
                socket.emit("videoAction", { roomId: boid_soid, action: "play", time: video.currentTime });
            });
            video.addEventListener("pause", () => {
                socket.emit("videoAction", { roomId: boid_soid, action: "pause", time: video.currentTime });
            });

            const interval = setInterval(() => {
                if (!video.paused && !video.ended) {
                    socket.emit("videoProgress", { roomId: boid_soid, time: video.currentTime });
                }
            }, 2000);

            return () => {
                cancelAnimationFrame(frameId);
                clearInterval(interval);
                video.pause();
                hls?.destroy();
            };
        }

        if (!isAdmin) {
            socket.on("videoActionSync", (data) => {
                console.log("User received:", data);
                const { action, time } = data;

                if (Math.abs(video.currentTime - (time || 0)) > 1) {
                    video.currentTime = time || 0;
                }

                if (action === "play") {
                    video
                        .play()
                        .then(() => console.log("User started video"))
                        .catch((e) => console.warn("Autoplay blocked:", e));
                } else if (action === "pause") {
                    video.pause();
                }
            });

            return () => {
                cancelAnimationFrame(frameId);
                video.pause();
                hls?.destroy();
                socket.off("videoActionSync");
            };
        }
    }, [isAdmin, boid_soid]);

    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex-1 flex justify-center items-center bg-black rounded-lg overflow-hidden">
                <canvas ref={canvasRef} width={640} height={360} />
            </div>

            {isAdmin && (
                <div className="flex justify-center gap-4 mt-3">
                    <button
                        onClick={() => {
                            const video = videoRef.current;
                            if (video) {
                                video.play();
                                socket.emit("videoAction", {
                                    roomId: boid_soid,
                                    action: "play",
                                    time: video.currentTime,
                                });
                            }
                        }}
                        className="bg-green-600 text-white px-4 py-2 rounded"
                    >
                        Play
                    </button>
                    <button
                        onClick={() => {
                            const video = videoRef.current;
                            if (video) {
                                video.pause();
                                socket.emit("videoAction", {
                                    roomId: boid_soid,
                                    action: "pause",
                                    time: video.currentTime,
                                });
                            }
                        }}
                        className="bg-red-600 text-white px-4 py-2 rounded"
                    >
                        Pause
                    </button>
                </div>
            )}
        </div>
    );
}
