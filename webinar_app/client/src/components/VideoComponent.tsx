type Props = {
    socket: any;
    inqId: string;
    boidSoid: string;
};

export default function VideoPlayer({ inqId, boidSoid }: Props) {
    return (
        <div>
            <h2 className="text-lg font-semibold mb-2">
                Webinar Video (INQ_ID: {inqId}, BOID_SOID: {boidSoid})
            </h2>
            <video
                controls
                width="100%"
                src="https://www.w3schools.com/html/mov_bbb.mp4"
                className="rounded-lg shadow"
            />
        </div>
    );
}
