import { useEffect, useState } from "react";
import axios from "axios";
import { socket } from "../socket";
import VideoPlayer from "./VideoComponent";
import ChatBox from "./ChatComponent";
import MaterialComponent from "./MaterialComponent";
import QandAComponent from "./QandAComponent";
import Poll from "./Poll";

export default function WebinarPage() {
    const [isAllowed, setIsAllowed] = useState<boolean | null>(null);
    const [inqId, setInqId] = useState<string | null>(null);
    const [boidSoid, setBoidSoid] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [tab, setTab] = useState<string | null>(null)

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const i = params.get("INQ_ID");
        const b = params.get("BOID_SOID");
        if (!i || !b) {
            setError("Missing INQ_ID or BOID_SOID in URL.");
            setIsAllowed(false);
            return;
        }

        setInqId(i);
        setBoidSoid(b);

        (async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/join-webinar", {
                    params: { inq_id: i, boid_soid: b },
                });

                if (res.status === 200) {
                    setIsAllowed(true);
                    socket.emit("joinRoom", { inq_id: i, boid_soid: b });
                } else {
                    setIsAllowed(false);
                }
            } catch (err: any) {
                setError(err?.response?.data?.message || "Invalid or expired webinar link.");
                setIsAllowed(false);
            }
        })();
    }, []);

    if (isAllowed === null) return <p className="text-center mt-10">Checking access...</p>;
    if (isAllowed === false)
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="text-center">
                    <h2 className="text-2xl font-semibold mb-2 text-red-600">Access Denied</h2>
                    <p>{error || "This webinar link is invalid or already in use."}</p>
                </div>
            </div>
        );

    return (
        <div className="flex flex-col md:flex-row h-screen">
            {/* Left side: video */}
            <div className="flex-1 p-4 border-r">
                <VideoPlayer socket={socket} inqId={inqId!} boidSoid={boidSoid!} />
            </div>

            {/* Right side: chat */}
            <div className="flex flex-col">
                <div className="flex space-x-2">
                    <div onClick={() => setTab("chat")}>Chat</div>
                    <div onClick={() => setTab("material")}>Material</div>
                    <div onClick={() => { setTab("q&a") }}>Q & A</div>
                    <div onClick={() => { setTab("poll") }}>Poll</div>
                </div>
                <div>
                    {
                        tab == "chat" && <div className="flex-1 p-4">
                            <ChatBox socket={socket} inqId={inqId!} boidSoid={boidSoid!} />
                        </div>
                    }


                    {
                        tab == "material" && <div className="flex-1 p-4">
                            <MaterialComponent />
                        </div>
                    }

                    {
                        tab == "q&a" && <div className="flex-1 p-4">
                            <QandAComponent />
                        </div>
                    }
                    {
                        tab == "poll" && <div className="flex-1 p-4">
                            <Poll />
                        </div>
                    }
                </div>
            </div>
        </div>
    );
}
