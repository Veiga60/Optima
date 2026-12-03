import { useRef, useState } from "react";
import TacticalBoard from "../components/TacticalBoard";
import { IoHandRightSharp } from "react-icons/io5";
import { IoTrash } from "react-icons/io5";
import { FaPencil } from "react-icons/fa6";
import '../style/Board.css'

export default function Board() {

    const [players, setPlayers] = useState([]);
    const [arrows, setArrows] = useState([]);
    const [currentArrow, setCurrentArrow] = useState();
    const [draggingId, setDraggingId] = useState(null);
    const svgRef = useRef(null);

    const [activeTool, setActiveTool] = useState('move');

    const tools = [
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

    const handleMouseDown = (id) => {
        if (activeTool == 'move') {
            setDraggingId(id);
        } else if (activeTool == 'delete') {
            setPlayers(prev => prev.filter(player => player.id !== id))
            setArrows(prev => prev.filter(arrow => arrow.id !== id))
        }
    }

    const handleBoardPointerDown = (e) => {
        if (activeTool !== 'draw') return;

        const coords = getSVGCoords(e);
        setCurrentArrow({
            id: Date.now(),
            x1: coords.x,
            y1: coords.y,
            x2: coords.x,
            y2: coords.y
        })
    }

    const handleMouseMove = (e) => {
        if (!draggingId && !currentArrow) return;

        const coords = getSVGCoords(e);
        if (activeTool === 'move') {
            setPlayers(prev => prev.map(p => p.id === draggingId ? { ...p, x: coords.x, y: coords.y } : p
            ));
        } else if (activeTool == 'draw' && currentArrow) {
            setCurrentArrow(prev => ({ ...prev, x2: coords.x, y2: coords.y }));
            return;
        }
    }

    const handleMouseUp = () => {
        setDraggingId(null);
        if (currentArrow) {
            setArrows(prev => [...prev, currentArrow]);
            setCurrentArrow(null);
        }
    };

    const spawnPlayerLocal = () => {
        let maxId = 0;
        players.map(player => { if (player.id > maxId) maxId = player.id });
        setPlayers(prev => prev.concat({ id: maxId + 1, number: '60', color: '#000000', textColor: '#ffffff', x: 500, y: 275 }))
    }

    const spawnPlayerVisiting = () => {
        let maxId = 0;
        players.map(player => { if (player.id > maxId) maxId = player.id });
        setPlayers(prev => prev.concat({ id: maxId + 1, number: '60', color: '#dc2626', textColor: '#ffffff', x: 500, y: 275 }))
    }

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
                    <button id="local" onClick={spawnPlayerLocal}>LOCAL</button>
                    <button id="visitante" onClick={spawnPlayerVisiting}>VISITANTE</button>
                </div>
            </div>
        </div>
    )
}