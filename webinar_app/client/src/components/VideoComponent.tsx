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
        const token = localStorage.getItem("token");
        if (!token || !boid_soid) {
            console.warn("No token or boid_soid found!");
            return;
        }
        socket.emit("joinVideoRoom", boid_soid);
        console.log("Joined room webinarRoom");

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) {
            console.error("Canvas or context not found");
            return;
        }

        const video = document.createElement("video");
        videoRef.current = video;

        video.crossOrigin = "anonymous";
        video.muted = isAdmin;
        video.playsInline = true;
        video.loop = false;
        video.controls = isAdmin;
        video.width = canvas.width;
        video.height = canvas.height;

        const hlsUrl = "http://localhost:5000/api/secure-hls/index.m3u8";
        let hls: Hls | null = null;

        console.log("Initializing HLS...");

        if (Hls.isSupported()) {
            hls = new Hls({
                enableWorker: true,
                xhrSetup: (xhr) => {
                    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
                },
            });

            hls.loadSource(hlsUrl);
            hls.attachMedia(video);

            hls.on(Hls.Events.MANIFEST_PARSED, async () => {
                console.log("HLS manifest parsed");
                try {
                    if (isAdmin) {
                        await video.play();
                        console.log("Admin video started");
                    } else {
                        console.log("Waiting for admin signal...");
                    }
                } catch (err) {
                    console.error("Video play error:", err);
                }
            });

            hls.on(Hls.Events.ERROR, (data) => {
                console.error("HLS error:", data);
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
                console.log("Admin started video");
                socket.emit("videoAction", { roomId: boid_soid, action: "play" });
            });

            video.addEventListener("pause", () => {
                console.log("Admin paused video");
                socket.emit("videoAction", { roomId: boid_soid, action: "pause" });
            });
        }

        if (!isAdmin) {
            socket.on("videoActionSync", (data) => {
                console.log("User received:", data);
                if (data.action === "play") {
                    video.play()
                        .then(() => console.log("User started video"))
                        .catch((e) => console.error("User play failed:", e));
                } else if (data.action === "pause") {
                    video.pause();
                    console.log("User paused video");
                }
            });
        }

        return () => {
            cancelAnimationFrame(frameId);
            video.pause();
            hls?.destroy();
            socket.off("videoActionSync");
        };
    }, [isAdmin]);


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
                                socket.emit("videoAction", { action: "play" });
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
                                socket.emit("videoAction", { action: "pause" });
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
