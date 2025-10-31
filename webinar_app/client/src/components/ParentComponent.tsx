import { useEffect, useState } from "react";
import axios from "axios";
import { socket } from "../socket";
import VideoPlayer from "./VideoComponent";
import ChatBox from "./ChatComponent";
import MaterialComponent from "./MaterialComponent";
import QandAComponent from "./QandAComponent";
import Poll from "./Poll";

type WebinarTab = "chat" | "material" | "q&a" | "poll";

const TabContent = ({
    tab,
    inqId,
    boidSoid,
    messages,
    setMessages,
    adminid,
}: {
    tab: WebinarTab;
    inqId: string;
    boidSoid: string;
    messages: string[];
    setMessages: React.Dispatch<React.SetStateAction<string[]>>;
    adminid: string;
}) => {
    switch (tab) {
        case "chat":
            return (
                <ChatBox
                    socket={socket}
                    inqId={inqId}
                    boidSoid={boidSoid}
                    messages={messages}
                    setMessages={setMessages}
                    adminid={adminid}
                />
            );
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
    const [adminId, setAdminId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<WebinarTab>("chat");
    const [messages, setMessages] = useState<string[]>([]);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const i = params.get("INQ_ID");
        const a = params.get("admin_id");
        const b = params.get("BOID_SOID");

        const isAdmin = !!a;

        if ((!i && !a) || !b) {
            setError("Missing INQ_ID/admin_id or BOID_SOID in URL.");
            setIsAllowed(false);
            return;
        }

        setInqId(i);
        setAdminId(a);
        setBoidSoid(b);

        const uniqueKey = isAdmin ? `webinar_lock_admin_${a}` : `webinar_lock_user_${i}`;
        const existingSession = localStorage.getItem(uniqueKey);

        if (existingSession) {
            setError("This webinar is already open in another tab.");
            setIsAllowed(false);
            return;
        }

        localStorage.setItem(uniqueKey, "true");

        const handleReload = async () => {
            await handleLeave();
            localStorage.removeItem(uniqueKey);
        };

        window.addEventListener("beforeunload", handleReload);
        window.addEventListener("pagehide", handleReload);

        (async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/join-webinar", {
                    params: isAdmin
                        ? { admin_id: a, boid_soid: b }
                        : { inq_id: i, boid_soid: b },
                });

                if (res.status === 200) {
                    setIsAllowed(true);
                    socket.emit("joinRoom", isAdmin ? { admin_id: a, boid_soid: b } : { inq_id: i, boid_soid: b });
                } else {
                    setIsAllowed(false);
                }
            } catch (err: any) {
                console.error("Join error:", err);
                setError(err?.response?.data?.message || "Invalid or expired webinar link.");
                setIsAllowed(false);
            }
        })();

        return () => {
            window.removeEventListener("beforeunload", handleReload);
            window.removeEventListener("pagehide", handleReload);
        };
    }, []);

    const handleLeave = async () => {
        try {
            const id = inqId || adminId;
            if (!id) return;

            const isAdmin = !!adminId;

            if (!isAdmin) {
                const res = await axios.post("http://localhost:5000/api/user-leave", { inq_id: id });

                if (res.status === 200) {
                    socket.disconnect();
                    const uniqueKey = `webinar_lock_user_${inqId}`;
                    localStorage.removeItem(uniqueKey);
                    localStorage.removeItem("user_token");
                    window.location.href = "http://localhost:5173/user_signin";
                }
            } else {
                socket.disconnect();
                const uniqueKey = `webinar_lock_admin_${inqId}`;
                localStorage.removeItem(uniqueKey);
                localStorage.removeItem("admin_token");
                window.location.href = "http://localhost:5173/admin_signin";
            }

        } catch (err: any) {
            console.error("Leave error:", err);
        }
    };


    if (isAllowed === null)
        return (
            <div className="flex justify-center items-center h-screen">
                <p className="text-xl">Checking access...</p>
            </div>
        );

    if (isAllowed === false)
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <div className="text-center p-8 bg-white shadow-xl rounded-lg">
                    <h2 className="text-2xl font-semibold mb-2 text-red-600">Access Denied</h2>
                    <p>{error || "This webinar link is invalid or already in use."}</p>
                </div>
            </div>
        );

    return (
        <div className="flex flex-col md:flex-row h-screen overflow-hidden">
            <div className="md:w-7/10 w-full md:h-full h-2/3 bg-black p-1 flex-shrink-0 relative overflow-visible">
                {adminId ? <VideoPlayer isAdmin={true} boid_soid={boidSoid} /> : <VideoPlayer isAdmin={false} boid_soid={boidSoid} />}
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

                {adminId ? (
                    <div className="flex-1 overflow-y-auto mb-2">
                        <ChatBox
                            socket={socket}
                            inqId={inqId || ""}
                            boidSoid={boidSoid || ""}
                            messages={messages}
                            setMessages={setMessages}
                            adminid={adminId || ""}
                        />
                    </div>
                ) : (
                    <>
                        <div className="flex justify-around border-b border-gray-200 bg-gray-50">
                            {(["chat", "material", "q&a", "poll"] as WebinarTab[]).map((key) => (
                                <button
                                    key={key}
                                    onClick={() => setActiveTab(key)}
                                    className={`flex-1 text-center py-3 text-sm font-medium transition duration-150 
              ${activeTab === key
                                            ? "text-blue-600 border-b-2 border-blue-600"
                                            : "text-gray-600 hover:bg-gray-100"
                                        }`}
                                >
                                    {key.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 overflow-y-auto mb-2">
                            <TabContent
                                tab={activeTab}
                                inqId={inqId || ""}
                                boidSoid={boidSoid || ""}
                                messages={messages}
                                setMessages={setMessages}
                                adminid={adminId || ""}
                            />
                        </div>
                    </>
                )}
            </div>

        </div>
    );
}
