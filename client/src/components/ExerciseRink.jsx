import '../style/ExerciseRink.css'

export default function ExerciseRink({ exercise }) {

    const pointsToPath = (points) => {
        if (!points || points.length === 0) return '';
        if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

        let d = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length - 1; i++) {
            const midX = (points[i].x + points[i + 1].x) / 2;
            const midY = (points[i].y + points[i + 1].y) / 2;
            d += ` Q ${points[i].x} ${points[i].y}, ${midX} ${midY}`;
        }

        const last = points[points.length - 1];
        d += ` L ${last.x} ${last.y}`;
        return d;
    };

    return (
        <>
            <svg
                className="tacticalBoard"
                viewBox="0 0 984 484"
                preserveAspectRatio="xMidYMid meet"
            >
                <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#1e293b" />
                    </marker>
                </defs>
                <rect
                    /*Rectangulo pista*/
                    x={2}
                    y={2}
                    rx={100}
                    ry={100}
                    strokeWidth={1}
                    width={980}
                    height={480}
                    fill='#49acfc'
                />
                <rect
                    /*Linea roja central*/
                    x={490}
                    y={2}
                    fill='#fc4949'
                    width={5}
                    height={480}
                />
                <circle
                    /*Circulo central*/
                    cx={493}
                    cy={250}
                    r={90}
                    fillOpacity={0}
                    strokeWidth={2}
                    stroke='#fc4949'
                />
                <circle
                    /*Faceoff 1*/
                    cx={225}
                    cy={100}
                    r={60}
                    fillOpacity={0}
                    strokeWidth={2}
                    stroke='#fc4949'
                />
                <circle
                    /*Punto Faceoff 1*/
                    cx={225}
                    cy={100}
                    r={3}
                    fill='#fc4949'
                />
                <circle
                    /*Faceoff 2*/
                    cx={225}
                    cy={380}
                    r={60}
                    fillOpacity={0}
                    strokeWidth={2}
                    stroke='#fc4949'
                />
                <circle
                    /*Punto Faceoff 2*/
                    cx={225}
                    cy={380}
                    r={3}
                    fill='#fc4949'
                />
                <circle
                    /*Faceoff 3*/
                    cx={750}
                    cy={380}
                    r={60}
                    fillOpacity={0}
                    strokeWidth={2}
                    stroke='#fc4949'
                />
                <circle
                    /*Punto Faceoff 3*/
                    cx={750}
                    cy={380}
                    r={3}
                    fill='#fc4949'
                />
                <circle
                    /*Faceoff 4*/
                    cx={750}
                    cy={100}
                    r={60}
                    fillOpacity={0}
                    strokeWidth={2}
                    stroke='#fc4949'
                />
                <circle
                    /*Punto Faceoff 4*/
                    cx={750}
                    cy={100}
                    r={3}
                    fill='#fc4949'
                />
                <rect
                    /*Linea gol izquierda*/
                    x={90}
                    y={3}
                    width={2}
                    height={478}
                    fill='#fc4949'
                />
                <rect
                    /*Linea gol derecha*/
                    x={891}
                    y={3}
                    width={2}
                    height={478}
                    fill='#fc4949'
                />
                <path
                    /*Porteria izquierda*/
                    d="M 91 225 L 75 225 Q 65 225 65 235 L 65 265 Q 65 275 75 275 L 91 275 Z"
                    fill="#ffffff"
                    fillOpacity={0.7}
                    stroke="#fc4949"
                    strokeWidth={2}
                />
                <path
                    /*Area izquierda */
                    d="M 92 215 A 35 35 0 0 1 92 285 Z"
                    fill="#fc4949"
                />
                <path
                    /*Porteria derecha*/
                    d="M 892 225 L 906 225 Q 916 225 916 235 L 916 265 Q 916 275 906 275 L 892 275 Z"
                    fill="#ffffff"
                    fillOpacity={0.7}
                    stroke="#fc4949"
                    strokeWidth={2}
                />
                <path
                    /*Area derecha*/
                    d="M 891 215 A 35 35 0 0 0 891 285 Z"
                    fill="#fc4949"
                />
                {
                    exercise?.players.map(player =>
                    (
                        <>
                            <g
                                key={player.id}
                                transform={`translate(${player.x}, ${player.y})`}
                            >
                                <circle
                                    r={18}
                                    fill={player.color}
                                    stroke="#ffffff"
                                    strokeWidth={2}
                                />
                                <text
                                    fill='#ffffff'
                                    textAnchor='middle'
                                    dominantBaseline='central'
                                    fontWeight={"bold"}
                                >
                                    {player.label}
                                </text>
                            </g>
                        </>
                    )
                    )
                }
                {
                    exercise?.arrows.map(arrow => (
                        (arrow.type == 'pass') ? (
                            <line
                                key={arrow.id}
                                x1={arrow.x1}
                                y1={arrow.y1}
                                x2={arrow.x2}
                                y2={arrow.y2}
                                stroke="#1e293b"
                                strokeWidth={1.5}
                                strokeDasharray={'8,6'}
                            />
                        ) : (
                            <path
                                key={arrow.id}
                                d={pointsToPath(arrow.points)}
                                fill="none"
                                stroke="#1e293b"
                                strokeWidth={1.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                markerEnd="url(#arrowhead)"
                            />
                        )
                    ))
                }
                {
                    exercise?.cones.map(cone => (
                        <g
                            key={cone.id}
                            transform={`translate(${cone.x}, ${cone.y})`}
                        >
                            <polygon
                                points="0,-12 -10,8 10,8"
                                fill="#ffed4bff"
                                stroke="#ffd500ff"
                                strokeWidth="2"
                            />
                        </g>
                    ))
                }
                {exercise?.pucks?.map((puck, index) => (
                    <circle
                        key={index}
                        cx={puck.x}
                        cy={puck.y}
                        r={4}
                        fill="#000000"
                        stroke="#656565ff"
                        strokeWidth={1.5}
                    />
                ))}
            </svg>
        </>
    )
}