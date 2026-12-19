import '../style/TacticalBoard.css'

export default function TacticalBoard({ svgRef, players, handleMouseDown, handleBoardPointerDown, handleMouseMove, handleMouseUp, arrows, currentArrow, uiScale = 1, activeTool = 'move', draggingId = null, isErasing = false, viewBox, isZoomed = false, isPanning = false }) {

    const s = uiScale;
    const isDragging = draggingId !== null;
    const isDrawing = Boolean(currentArrow);
    const viewBoxStr = viewBox
        ? `${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`
        : '0 0 984 484';

    const boardClassName = [
        'tacticalBoard',
        `tool-${activeTool}`,
        isDragging && 'is-dragging',
        isErasing && 'is-erasing',
        isDrawing && 'is-drawing',
        isZoomed && 'is-zoomed',
        isPanning && 'is-panning',
    ].filter(Boolean).join(' ');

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
                ref={svgRef}
                className={boardClassName}
                viewBox={viewBoxStr}
                preserveAspectRatio="xMidYMid meet"
                onPointerMove={handleMouseMove}
                onPointerUp={handleMouseUp}
                onPointerCancel={handleMouseUp}
                onPointerLeave={handleMouseUp}
                onPointerDown={handleBoardPointerDown}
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
                {arrows.map(arrow => (
                    arrow.type === 'pass' ? (
                        <line
                            key={arrow.id}
                            x1={arrow.x1}
                            y1={arrow.y1}
                            x2={arrow.x2}
                            y2={arrow.y2}
                            stroke="#1e293b"
                            strokeWidth={1.5 * s}
                            strokeDasharray={`${8 * s},${6 * s}`}
                            markerEnd="url(#arrowhead)"
                            onPointerDown={(e) => { e.stopPropagation(); handleMouseDown(arrow.id, e) }}
                        />
                    ) : (
                        <path
                            key={arrow.id}
                            d={pointsToPath(arrow.points)}
                            fill="none"
                            stroke="#1e293b"
                            strokeWidth={1.5 * s}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            markerEnd="url(#arrowhead)"
                            onPointerDown={(e) => { e.stopPropagation(); handleMouseDown(arrow.id, e) }}
                        />
                    )
                ))}

                {currentArrow && (currentArrow.type === 'pass' ? (
                    <line
                        x1={currentArrow.x1}
                        y1={currentArrow.y1}
                        x2={currentArrow.x2}
                        y2={currentArrow.y2}
                        stroke="#1e293b"
                        strokeWidth={1.5 * s}
                        strokeDasharray={`${8 * s},${6 * s}`}
                        markerEnd="url(#arrowhead)"
                        opacity={0.6}
                    />
                ) : (
                    <path
                        d={pointsToPath(currentArrow.points)}
                        fill="none"
                        stroke="#1e293b"
                        strokeWidth={1.5 * s}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        markerEnd="url(#arrowhead)"
                    />
                ))}

                {players && players.map(player => (
                    <g
                        key={player.id}
                        className="boardPlayer"
                        transform={`translate(${player.x}, ${player.y})`}
                        onPointerDown={(e) => { e.stopPropagation(); handleMouseDown(player.id, e) }}
                    >
                        {player?.logo ? (
                            <>
                                <circle
                                    r={18}
                                    fill={player.color}
                                    stroke="#ffffff"
                                    strokeWidth={2}
                                />
                                <image
                                    href={`/logos/${player.logo}`}
                                    x={-15}
                                    y={-15}
                                    width={30}
                                    height={30}
                                    preserveAspectRatio="xMidYMid meet"
                                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                                />
                            </>
                        ) : (
                            <circle
                                r={18}
                                fill={player.color}
                                stroke="#ffffff"
                                strokeWidth={2}
                            />
                        )}
                    </g>
                ))}
            </svg>
        </>
    )
}
