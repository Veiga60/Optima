import { useRef, useState } from "react";
import TacticalBoard from "../components/TacticalBoard";
import { IoHandRightSharp } from "react-icons/io5";
import { IoTrash } from "react-icons/io5";
import { FaPencil } from "react-icons/fa6";
import { FiPlusCircle } from "react-icons/fi";

import '../style/Board.css'

export default function Board() {

    const [players, setPlayers] = useState([]);
    const [arrows, setArrows] = useState([]);
    const [currentArrow, setCurrentArrow] = useState();
    const [draggingId, setDraggingId] = useState(null);
    const [isErasing, setIsErasing] = useState(false);

    const svgRef = useRef(null);

    const [activeTool, setActiveTool] = useState('move');

    const tools = [
        {
            id: 'add', icon: FiPlusCircle
        },
        {
            id: 'move', icon: IoHandRightSharp
        },
        {
            id: 'draw', icon: FaPencil
        },
        {
            id: 'delete', icon: IoTrash
        }
    ]

    const getSVGCoords = (e) => {
        const svg = svgRef.current;
        if (!svg) return { x: 0, y: 0 };
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
    };

    const handleMouseDown = (id, e) => {
        if (activeTool == 'move') {
            setDraggingId(id);
        } else if (activeTool == 'draw') {
            const coords = getSVGCoords(e);
            setCurrentArrow({
                id: Date.now(),
                type: 'skate',
                points: [{ x: coords.x, y: coords.y }]
            })
        }
    }

    const handleBoardPointerDown = (e) => {
        const coords = getSVGCoords(e);
        if (activeTool === 'delete') {
            setIsErasing(true);
            return;
        } else if (activeTool == 'add') {
            if (coords.x < 500) {
                spawnPlayerLocal(coords);
            } else {
                spawnPlayerVisiting(coords);
            }
        }

        if (activeTool !== 'draw') return;

        setCurrentArrow({
            id: Date.now(),
            type: 'pass',
            x1: coords.x,
            y1: coords.y,
            x2: coords.x,
            y2: coords.y
        })
    }

    const handleMouseMove = (e) => {
        if (!draggingId && !currentArrow && !isErasing) return;

        const coords = getSVGCoords(e);
        if (activeTool === 'move') {
            setPlayers(prev => prev.map(p => p.id === draggingId ? { ...p, x: coords.x, y: coords.y } : p
            ));
        } else if (activeTool == 'draw' && currentArrow) {
            if (currentArrow.type === 'pass') {
                setCurrentArrow(prev => ({ ...prev, x2: coords.x, y2: coords.y }));
            } else {
                const lastPoint = currentArrow.points[currentArrow.points.length - 1];
                const distance = Math.hypot(coords.x - lastPoint.x, coords.y - lastPoint.y);

                if (distance > 10) {
                    setCurrentArrow(prev => ({
                        ...prev,
                        points: [...prev.points, { x: coords.x, y: coords.y }]
                    }));
                }
            }
        } else if (activeTool == 'delete' && isErasing) {
            eraseAt(coords);
        }
    }

    const handleMouseUp = () => {
        setDraggingId(null);
        setIsErasing(false);
        if (currentArrow) {
            setArrows(prev => [...prev, currentArrow]);
            setCurrentArrow(null);
        }
    };

    const spawnPlayerLocal = (coords) => {
        let maxId = 0;
        players.map(player => { if (player.id > maxId) maxId = player.id });
        setPlayers(prev => prev.concat({ id: maxId + 1, number: '60', color: '#000000', textColor: '#ffffff', x: coords.x, y: coords.y }))
    }

    const spawnPlayerVisiting = (coords) => {
        let maxId = 0;
        players.map(player => { if (player.id > maxId) maxId = player.id });
        setPlayers(prev => prev.concat({ id: maxId + 1, number: '60', color: '#dc2626', textColor: '#ffffff', x: coords.x, y: coords.y }))
    }

    const distanceToSegment = (px, py, x1, y1, x2, y2) => {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        if (lenSq === 0) return Math.hypot(px - x1, py - y1);
        let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    };

    const eraseAt = (coords) => {
        setPlayers(prev => prev.filter(p => Math.hypot(p.x - coords.x, p.y - coords.y) > 25));
        setArrows(prev => prev.filter(a => distanceToSegment(coords.x, coords.y, a.x1, a.y1, a.x2, a.y2) > 15));
    };

    return (
        <div id="mainDiv">
            <div id="tacticalBoardMainDiv">
                <TacticalBoard
                    svgRef={svgRef}
                    players={players}
                    handleMouseDown={handleMouseDown}
                    handleBoardPointerDown={handleBoardPointerDown}
                    handleMouseMove={handleMouseMove}
                    handleMouseUp={handleMouseUp}
                    arrows={arrows}
                    currentArrow={currentArrow}
                />
            </div>
            <div id="toolBarDiv">
                <div id="toolbar">
                    {
                        tools.map(tool => {
                            const Icon = tool.icon;
                            return (
                                <div key={tool.id} className="toolDiv" onClick={() => setActiveTool(tool.id)}>
                                    <Icon className="toolIcon" size={50} />
                                </div>
                            )
                        })
                    }
                    {/* <button id="local" onClick={spawnPlayerLocal}>LOCAL</button>
                    <button id="visitante" onClick={spawnPlayerVisiting}>VISITANTE</button> */}
                </div>
            </div>
        </div>
    )
}