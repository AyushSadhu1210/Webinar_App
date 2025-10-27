import { useEffect, useState } from "react";
import axios from "axios";
import { socket } from "../socket";
import VideoPlayer from "./VideoComponent";
import ChatBox from "./ChatComponent";
import MaterialComponent from "./MaterialComponent";
import QandAComponent from "./QandAComponent";
import Poll from "./Poll";

type WebinarTab = "chat" | "material" | "q&a" | "poll";

const TabContent = ({ tab, inqId, boidSoid, messages, setMessages }: { tab: WebinarTab; inqId: string; boidSoid: string, messages: string[], setMessages: React.Dispatch<React.SetStateAction<string[]>> }) => {
    switch (tab) {
        case "chat":
            return <ChatBox socket={socket} inqId={inqId} boidSoid={boidSoid} messages={messages} setMessages={setMessages} />;
        case "material":
            return <MaterialComponent />;
        case "q&a":
            return <QandAComponent />;
        case "poll":
            return <Poll />;
        default:
            return null;
    }
};

export default function WebinarPage() {
    const [isAllowed, setIsAllowed] = useState<boolean | null>(null);
    const [inqId, setInqId] = useState<string | null>(null);
    const [boidSoid, setBoidSoid] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<WebinarTab>("chat");
    const [messages, setMessages] = useState<string[]>([]);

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

        const existingSession = localStorage.getItem(`webinar_lock_${i}`);
        if (existingSession) {
            setError("This webinar is already open in another tab.");
            setIsAllowed(false);
            return;
        }
        localStorage.setItem(`webinar_lock_${i}`, "true");

        const handleUnload = () => {
            handleLeave();
        };

        window.addEventListener("beforeunload", handleUnload);
        window.addEventListener("pagehide", handleUnload);

        (async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/join-webinar", {
                    params: { inq_id: i, boid_soid: b },
                });
                if (res.status === 200) {
                    setIsAllowed(true);
                    socket.emit("joinRoom", { inq_id: i, boid_soid: b });
                } else setIsAllowed(false);
            } catch (err: any) {
                setError(err?.response?.data?.message || "Invalid or expired webinar link.");
                setIsAllowed(false);
            }
        })();

        return () => {
            window.removeEventListener("beforeunload", handleUnload);
            window.removeEventListener("pagehide", handleUnload);
        };
    }, []);


    const handleLeave = async () => {
        try {
            if (!inqId) return;

            const url = "http://localhost:5000/api/user-leave";
            const payload = JSON.stringify({ inq_id: inqId });

            // Use sendBeacon for reliable unload
            const blob = new Blob([payload], { type: "application/json" });
            navigator.sendBeacon(url, blob);

            // Cleanup local data immediately
            socket.disconnect();
            localStorage.removeItem(`webinar_lock_${inqId}`);
            setError("You have left the webinar.");
            setIsAllowed(false);
        } catch (err) {
            console.error("Leave error:", err);
        }
    };

    if (isAllowed === null) return <div className="flex justify-center items-center h-screen"><p className="text-xl">Checking access...</p></div>;
    if (isAllowed === false)
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="text-center p-8 bg-white shadow-xl rounded-lg">
                    <h2 className="text-2xl font-semibold mb-2 text-red-600">Access Denied</h2>
                    <p>{error || "This webinar link is invalid or already in use."}</p>
                </div>
            </div>
        );

    if (!inqId || !boidSoid) return null;

    return (
        <div className="flex flex-col md:flex-row h-screen overflow-hidden">

            <div className="md:w-7/10 w-full md:h-full h-2/3 bg-black p-1 flex-shrink-0 relative overflow-visible">
                <VideoPlayer inqId={inqId} boidSoid={boidSoid} />
            </div>



            <div className="md:w-3/10 w-full md:h-full h-1/3 flex flex-col bg-white border-l border-gray-300 shadow-xl flex-shrink-0">

                <div className="p-2 border-b border-gray-200">
                    <button
                        onClick={handleLeave}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-medium transition"
                    >
                        Leave Webinar
                    </button>
                </div>

                <div className="flex justify-around border-b border-gray-200 bg-gray-50">
                    {([
                        { key: "chat", label: "Chat" },
                        { key: "material", label: "Material" },
                        { key: "q&a", label: "Q & A" },
                        { key: "poll", label: "Poll" },
                    ] as { key: WebinarTab, label: string }[]).map((t) => (
                        <button
                            key={t.key}
                            onClick={() => setActiveTab(t.key)}
                            className={`flex-1 text-center py-3 text-sm font-medium transition duration-150 
                                ${activeTab === t.key
                                    ? "text-blue-600 border-b-2 border-blue-600"
                                    : "text-gray-600 hover:bg-gray-100"
                                }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto mb-2">
                    <TabContent tab={activeTab} inqId={inqId} boidSoid={boidSoid} messages={messages} setMessages={setMessages} />
                </div>
            </div>
        </div>
    );
} 